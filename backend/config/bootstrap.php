<?php
declare(strict_types=1);
define('ROOT', dirname(__DIR__));
(function () {
    $f = ROOT . '/.env';
    if (!is_file($f)) return;
    foreach (file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $l) {
        if ($l[0] === '#' || !str_contains($l, '=')) continue;
        [$k, $v] = explode('=', $l, 2);
        $_ENV[trim($k)] = trim($v, "\" '");
    }
})();
function env(string $k, $d = null) { return $_ENV[$k] ?? $d; }
// Fallbacks so the app still runs when the mbstring extension is not enabled (e.g. default Windows PHP).
if (!function_exists('mb_strlen')) { function mb_strlen($s) { return preg_match_all('/./su', (string)$s) ?: 0; } }
if (!function_exists('mb_substr')) { function mb_substr($s, $a, $l = null) { preg_match_all('/./su', (string)$s, $m); return implode('', array_slice($m[0], $a, $l)); } }
define('IS_PROD', env('APP_ENV', 'production') === 'production');

class ApiError extends Exception {
    public function __construct(string $m, public int $status = 400, public array $errors = []) { parent::__construct($m); }
}

function db(): PDO {
    static $pdo;
    return $pdo ??= new PDO(
        sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', env('DB_HOST', '127.0.0.1'), env('DB_PORT', '3306'), env('DB_NAME', 'portfolio_cms')),
        env('DB_USER', 'root'), env('DB_PASS', ''),
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
    );
}

function send(array $body, int $code): never {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function ok($data = null, string $msg = 'OK', int $code = 200, array $meta = []): never {
    send(['success' => true, 'message' => $msg, 'data' => $data] + ($meta ? ['meta' => $meta] : []), $code);
}

set_exception_handler(function (Throwable $e) {
    if ($e instanceof ApiError) send(['success' => false, 'message' => $e->getMessage(), 'errors' => $e->errors], $e->status);
    error_log((string)$e);
    send(['success' => false, 'message' => IS_PROD ? 'Server error' : $e->getMessage(), 'errors' => []], 500);
});

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && in_array($origin, array_map('trim', explode(',', env('FRONTEND_URL', ''))), true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Vary: Origin');
}
