<?php
// Usage: php backend/database/create_admin.php you@example.com "Your Name"
if (PHP_SAPI !== 'cli') exit('CLI only');
require dirname(__DIR__) . '/config/bootstrap.php';
[$_, $email, $name] = $argv + [null, null, 'Admin'];
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) exit("Usage: php create_admin.php email \"Name\"\n");
echo 'Password (min 12 chars; visible as you type): ';
$pw = trim(fgets(STDIN));
if (strlen($pw) < 12) exit("Password too short.\n");
db()->prepare('INSERT INTO admins (name, email, password_hash) VALUES (?,?,?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), name = VALUES(name)')
    ->execute([$name, strtolower($email), password_hash($pw, PASSWORD_DEFAULT)]);
echo "Admin saved.\n";
