<?php
const LEVELS = ['learning', 'working', 'proficient', 'advanced'];
const RES = [
    'categories' => ['table' => 'categories', 'order' => 'x.display_order, x.name', 'slug' => 'name', 'req' => ['name'],
        'f' => ['name' => ['str', 100], 'display_order' => ['int']]],
    'skill_categories' => ['table' => 'skill_categories', 'order' => 'x.display_order, x.name', 'req' => ['name'],
        'f' => ['name' => ['str', 100], 'display_order' => ['int']]],
    'technologies' => ['table' => 'technologies', 'order' => 'x.display_order, x.name', 'slug' => 'name', 'req' => ['name'],
        'select' => 'SELECT x.*, c.name AS category_name FROM technologies x LEFT JOIN skill_categories c ON c.id = x.skill_category_id',
        'f' => ['name' => ['str', 100], 'skill_category_id' => ['int'], 'icon' => ['str', 255], 'proficiency' => ['enum', LEVELS],
                'show_in_stack' => ['bool'], 'display_order' => ['int']]],
    'skills' => ['table' => 'skills', 'order' => 'c.display_order, x.display_order, x.name', 'req' => ['name', 'skill_category_id'],
        'select' => 'SELECT x.*, c.name AS category_name FROM skills x JOIN skill_categories c ON c.id = x.skill_category_id',
        'f' => ['name' => ['str', 100], 'skill_category_id' => ['int'], 'proficiency' => ['enum', LEVELS], 'display_order' => ['int']]],
    'experiences' => ['table' => 'experiences', 'order' => 'x.display_order, x.start_date DESC', 'req' => ['job_title', 'company', 'start_date'],
        'f' => ['job_title' => ['str', 150], 'company' => ['str', 150], 'start_date' => ['date'], 'end_date' => ['date'],
                'is_current' => ['bool'], 'description' => ['text'], 'responsibilities' => ['json'], 'display_order' => ['int']]],
    'services' => ['table' => 'services', 'order' => 'x.display_order, x.id', 'req' => ['title', 'description'], 'public_where' => 'x.is_active = 1',
        'm2m' => ['table' => 'service_technologies', 'key' => 'service_id', 'other' => 'technology_id', 'field' => 'technology_ids'],
        'f' => ['title' => ['str', 150], 'description' => ['text', 2000], 'icon' => ['str', 100], 'starting_price' => ['str', 50],
                'is_active' => ['bool'], 'display_order' => ['int']]],
];

function res_attach(array $c, array $rows): array {
    if (isset($c['m2m'])) {
        $m = $c['m2m'];
        $map = [];
        foreach (db()->query("SELECT `{$m['key']}` k, `{$m['other']}` o FROM `{$m['table']}`") as $r) $map[$r['k']][] = (int)$r['o'];
        foreach ($rows as &$r) $r[$m['field']] = $map[$r['id']] ?? [];
    }
    return array_map(fn($r) => shape($r, $c['f']), $rows);
}
function res_list(string $key, bool $admin): never {
    $c = RES[$key];
    $sql = ($c['select'] ?? "SELECT x.* FROM `{$c['table']}` x")
        . (!$admin && isset($c['public_where']) ? " WHERE {$c['public_where']}" : '') . " ORDER BY {$c['order']}";
    ok(res_attach($c, db()->query($sql)->fetchAll()));
}
function res_row(string $key, int $id): ?array {
    $c = RES[$key];
    $st = db()->prepare(($c['select'] ?? "SELECT x.* FROM `{$c['table']}` x") . ' WHERE x.id = ?');
    $st->execute([$id]);
    $r = $st->fetch();
    return $r ? res_attach($c, [$r])[0] : null;
}
function res_save(string $key, ?int $id): never {
    $c = RES[$key]; $in = input(); $t = $c['table'];
    if ($id !== null && !res_row($key, $id)) throw new ApiError('Not found', 404);
    $d = clean($c['f'], $c['req'], $in, $id !== null);
    if (isset($c['slug'])) {
        if ($id === null) $d['slug'] = unique_slug($t, slugify((string)($in['slug'] ?? $d[$c['slug']])), null);
        elseif (!empty($in['slug'])) $d['slug'] = unique_slug($t, slugify((string)$in['slug']), $id);
    }
    try {
        if ($id === null) {
            $cols = array_keys($d);
            db()->prepare("INSERT INTO `$t` (`" . implode('`,`', $cols) . '`) VALUES (' . implode(',', array_fill(0, count($cols), '?')) . ')')->execute(array_values($d));
            $id = (int)db()->lastInsertId(); $created = true;
        } elseif ($d) {
            db()->prepare("UPDATE `$t` SET " . implode(',', array_map(fn($k) => "`$k` = ?", array_keys($d))) . ' WHERE id = ?')->execute([...array_values($d), $id]);
        }
        if (isset($c['m2m']) && array_key_exists($c['m2m']['field'], $in)) sync_m2m($c['m2m'], $id, $in[$c['m2m']['field']]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') throw new ApiError('Duplicate value or invalid reference', 409);
        throw $e;
    }
    log_activity(isset($created) ? 'create' : 'update', $key, $id);
    ok(res_row($key, $id), isset($created) ? 'Created successfully' : 'Updated successfully', isset($created) ? 201 : 200);
}
function sync_m2m(array $m, int $id, $ids): void {
    $ids = array_values(array_unique(array_map('intval', is_array($ids) ? $ids : [])));
    db()->prepare("DELETE FROM `{$m['table']}` WHERE `{$m['key']}` = ?")->execute([$id]);
    $st = db()->prepare("INSERT INTO `{$m['table']}` (`{$m['key']}`, `{$m['other']}`) VALUES (?, ?)");
    foreach ($ids as $o) $st->execute([$id, $o]);
}
function res_delete(string $key, int $id): never {
    if (!res_row($key, $id)) throw new ApiError('Not found', 404);
    try { db()->prepare('DELETE FROM `' . RES[$key]['table'] . '` WHERE id = ?')->execute([$id]); }
    catch (PDOException $e) { if ($e->getCode() === '23000') throw new ApiError('This item is still in use and cannot be deleted', 409); throw $e; }
    log_activity('delete', $key, $id);
    ok(null, 'Deleted successfully');
}
