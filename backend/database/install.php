<?php
// One-step setup:  php backend/database/install.php
// Creates .env, the database, tables, starter content and your admin account.
if (PHP_SAPI !== 'cli') exit('CLI only');
$root = dirname(__DIR__);
$ask = function (string $key, string $label, string $def = '') {
    $v = getenv('PF_' . $key);
    if ($v !== false) return $v;
    echo $label . ($def !== '' ? " [$def]" : '') . ': ';
    $r = trim((string)fgets(STDIN));
    return $r !== '' ? $r : $def;
};
$host = $ask('DB_HOST', 'MySQL host', '127.0.0.1');
$port = $ask('DB_PORT', 'MySQL port', '3306');
$name = preg_replace('/[^A-Za-z0-9_]/', '', $ask('DB_NAME', 'Database name', 'portfolio_cms'));
$user = $ask('DB_USER', 'MySQL user', 'root');
$pass = $ask('DB_PASS', 'MySQL password (can be empty)', '');
$email = strtolower($ask('ADMIN_EMAIL', 'Admin email'));
$aname = $ask('ADMIN_NAME', 'Your name', 'Muhammad Ahmad');
$apass = $ask('ADMIN_PASS', 'Admin password (min 12 chars)');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) exit("Invalid admin email.\n");
if (strlen($apass) < 12) exit("Admin password must be at least 12 characters.\n");

$opts = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC];
try {
    $pdo = new PDO("mysql:host=$host;port=$port;charset=utf8mb4", $user, $pass, $opts);
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$name` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `$name`");
} catch (PDOException $e) { exit("Database connection failed: " . $e->getMessage() . "\n"); }

$run = function (string $file) use ($pdo) {
    $sql = preg_replace('/^\s*--.*$/m', '', file_get_contents($file));
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $st) {
        if (preg_match('/^(CREATE DATABASE|USE)\b/i', $st)) continue;
        $pdo->exec($st);
    }
};
$exists = $pdo->query("SHOW TABLES LIKE 'admins'")->fetch();
if (!$exists) { $run(__DIR__ . '/schema.sql'); $run(__DIR__ . '/seed.sql'); echo "Database created and seeded.\n"; }
else echo "Tables already exist; skipping schema and seed.\n";

$pdo->prepare('INSERT INTO admins (name, email, password_hash) VALUES (?,?,?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), name = VALUES(name)')
    ->execute([$aname, $email, password_hash($apass, PASSWORD_DEFAULT)]);

$envFile = $root . '/.env';
if (!is_file($envFile)) {
    file_put_contents($envFile, "APP_ENV=development\nAPP_SECRET=" . bin2hex(random_bytes(24)) . "\nDB_HOST=$host\nDB_PORT=$port\nDB_NAME=$name\nDB_USER=$user\nDB_PASS=$pass\nFRONTEND_URL=http://localhost:5173\nCOOKIE_SAMESITE=Lax\n");
    echo ".env written.\n";
} else echo ".env already exists; left unchanged.\n";
echo "Done. Admin: $email\n";
