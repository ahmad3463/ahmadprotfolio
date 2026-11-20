<?php
// Dev server: php -S localhost:8000 -t backend backend/router.php
$p = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (str_starts_with($p, '/uploads/') && is_file(__DIR__ . $p) && !str_ends_with($p, '.php')) return false;
require __DIR__ . '/api/index.php';
