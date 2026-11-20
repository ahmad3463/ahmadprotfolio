<?php
function input(): array {
    if (!empty($_POST)) return $_POST;
    $d = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($d) ? $d : [];
}
function slugify(string $s): string {
    $s = strtolower(trim(preg_replace('/[^\p{L}\p{N}]+/u', '-', $s), '-'));
    return $s !== '' ? mb_substr($s, 0, 150) : 'item';
}
function unique_slug(string $table, string $slug, ?int $exceptId): string {
    $base = $slug; $n = 1;
    while (true) {
        $st = db()->prepare("SELECT id FROM `$table` WHERE slug = ? AND id <> ?");
        $st->execute([$slug, $exceptId ?? 0]);
        if (!$st->fetch()) return $slug;
        $slug = $base . '-' . (++$n);
    }
}
function ip_hash(): string { return hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . env('APP_SECRET', '')); }
function rate_check(string $bucket, int $max, int $window): void {
    $st = db()->prepare('SELECT COUNT(*) FROM rate_limits WHERE bucket=? AND ip_hash=? AND created_at > (NOW() - INTERVAL ' . (int)$window . ' SECOND)');
    $st->execute([$bucket, ip_hash()]);
    if ((int)$st->fetchColumn() >= $max) throw new ApiError('Too many attempts. Please try again later.', 429);
}
function rate_hit(string $bucket): void {
    db()->prepare('INSERT INTO rate_limits (bucket, ip_hash) VALUES (?, ?)')->execute([$bucket, ip_hash()]);
    if (random_int(1, 100) === 1) db()->exec('DELETE FROM rate_limits WHERE created_at < (NOW() - INTERVAL 1 DAY)');
}
function log_activity(string $action, string $entity, ?int $id = null, ?string $details = null): void {
    db()->prepare('INSERT INTO activity_logs (admin_id, action, entity, entity_id, details) VALUES (?,?,?,?,?)')
        ->execute([$_SESSION['admin_id'] ?? null, $action, $entity, $id, $details ? mb_substr($details, 0, 255) : null]);
}
/** Validate + cast input. $f = field => [type, arg]. */
function clean(array $f, array $req, array $in, bool $partial): array {
    $d = []; $e = [];
    foreach ($f as $k => $t) {
        if (!array_key_exists($k, $in)) { if (!$partial && in_array($k, $req, true)) $e[$k] = 'Required'; continue; }
        $v = $in[$k];
        if (is_string($v)) $v = trim($v);
        if ($v === '' || $v === null) {
            if (in_array($k, $req, true)) { $e[$k] = 'Required'; continue; }
            $d[$k] = $t[0] === 'bool' ? 0 : ($t[0] === 'int' ? (str_ends_with($k, '_id') ? null : 0) : null);
            continue;
        }
        switch ($t[0]) {
            case 'str': case 'text':
                if (!is_string($v)) { $e[$k] = 'Invalid'; break; }
                if (mb_strlen($v) > ($t[1] ?? 65000)) { $e[$k] = 'Too long'; break; }
                $d[$k] = $v; break;
            case 'url':
                if (!is_string($v) || strlen($v) > 500 || !preg_match('#^https?://#i', $v) || !filter_var($v, FILTER_VALIDATE_URL)) { $e[$k] = 'Invalid URL'; break; }
                $d[$k] = $v; break;
            case 'int':
                if (filter_var($v, FILTER_VALIDATE_INT) === false) { $e[$k] = 'Must be a number'; break; }
                $d[$k] = (int)$v; break;
            case 'bool': $d[$k] = filter_var($v, FILTER_VALIDATE_BOOLEAN) ? 1 : 0; break;
            case 'date':
                $dt = DateTime::createFromFormat('Y-m-d', (string)$v);
                if (!$dt || $dt->format('Y-m-d') !== $v) { $e[$k] = 'Use YYYY-MM-DD'; break; }
                $d[$k] = $v; break;
            case 'enum':
                if (!in_array($v, $t[1], true)) { $e[$k] = 'Invalid option'; break; }
                $d[$k] = $v; break;
            case 'json':
                if (!is_array($v)) { $e[$k] = 'Must be a list'; break; }
                $d[$k] = json_encode(array_values(array_map(fn($x) => mb_substr(trim((string)$x), 0, 500), $v)), JSON_UNESCAPED_UNICODE); break;
        }
    }
    if ($e) throw new ApiError('Validation failed', 422, $e);
    return $d;
}
function shape(array $row, array $f): array {
    foreach ($f as $k => $t) {
        if (!array_key_exists($k, $row) || $row[$k] === null) continue;
        if ($t[0] === 'bool') $row[$k] = (bool)$row[$k];
        if ($t[0] === 'json') $row[$k] = json_decode($row[$k], true) ?: [];
    }
    return $row;
}
function page_params(int $default = 10): array {
    $page = max(1, (int)($_GET['page'] ?? 1));
    $per = min(50, max(1, (int)($_GET['per_page'] ?? $default)));
    return [$page, $per, ($page - 1) * $per];
}
function delete_file(?string $p): void {
    if (!$p || !str_starts_with($p, 'uploads/') || str_contains($p, '..')) return;
    $f = ROOT . '/' . $p;
    if (is_file($f)) @unlink($f);
}
