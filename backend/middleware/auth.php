<?php
function start_session(): void {
    if (session_status() !== PHP_SESSION_NONE) return;
    session_name('pf_sid');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'secure' => IS_PROD, 'samesite' => env('COOKIE_SAMESITE', 'Lax')]);
    session_start();
}
function admin_required(): int {
    start_session();
    if (empty($_SESSION['admin_id'])) throw new ApiError('Authentication required', 401);
    if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
        if (!hash_equals($_SESSION['csrf'] ?? '', $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) throw new ApiError('Invalid CSRF token', 403);
    }
    return (int)$_SESSION['admin_id'];
}
