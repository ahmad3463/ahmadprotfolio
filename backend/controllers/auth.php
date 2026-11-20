<?php
function auth_login(): never {
    $in = input();
    rate_check('login', 5, 900);
    $email = strtolower(trim((string)($in['email'] ?? '')));
    $pass = (string)($in['password'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $pass === '') throw new ApiError('Email and password are required', 422);
    $st = db()->prepare('SELECT * FROM admins WHERE email = ?');
    $st->execute([$email]);
    $a = $st->fetch();
    $hash = $a['password_hash'] ?? '$2y$10$usesomesillystringforsalt.invalidhashinvalidhashinvalidhash12';
    if (!password_verify($pass, $hash) || !$a) { rate_hit('login'); throw new ApiError('Invalid credentials', 401); }
    start_session();
    session_regenerate_id(true);
    $_SESSION['admin_id'] = (int)$a['id'];
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    db()->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = ?')->execute([$a['id']]);
    log_activity('login', 'admin', (int)$a['id']);
    ok(['admin' => ['id' => (int)$a['id'], 'name' => $a['name'], 'email' => $a['email']], 'csrf' => $_SESSION['csrf']], 'Logged in');
}
function auth_me(): never {
    start_session();
    if (empty($_SESSION['admin_id'])) throw new ApiError('Authentication required', 401);
    $st = db()->prepare('SELECT id, name, email FROM admins WHERE id = ?');
    $st->execute([$_SESSION['admin_id']]);
    $a = $st->fetch();
    if (!$a) { session_destroy(); throw new ApiError('Authentication required', 401); }
    ok(['admin' => $a, 'csrf' => $_SESSION['csrf']]);
}
function auth_logout(): never {
    admin_required();
    $_SESSION = [];
    session_destroy();
    ok(null, 'Logged out');
}
