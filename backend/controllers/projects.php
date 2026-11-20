<?php
const PROJECT_F = [
    'category_id' => ['int'], 'title' => ['str', 200], 'short_description' => ['str', 500], 'full_description' => ['text'],
    'thumbnail' => ['str', 255], 'live_url' => ['url'], 'github_url' => ['url'], 'challenges' => ['text'], 'contribution' => ['text'],
    'technical_implementation' => ['text'], 'results' => ['text'], 'is_featured' => ['bool'], 'status' => ['enum', ['draft', 'published']],
    'display_order' => ['int'], 'meta_title' => ['str', 200], 'meta_description' => ['str', 320],
];
const PROJECT_SELECT = 'SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM projects p LEFT JOIN categories c ON c.id = p.category_id';

function project_techs(array $ids): array {
    if (!$ids) return [];
    $in = implode(',', array_fill(0, count($ids), '?'));
    $st = db()->prepare("SELECT pt.project_id, t.id, t.name, t.slug, t.icon FROM project_technologies pt JOIN technologies t ON t.id = pt.technology_id WHERE pt.project_id IN ($in) ORDER BY t.name");
    $st->execute($ids);
    $m = [];
    foreach ($st as $r) $m[$r['project_id']][] = ['id' => (int)$r['id'], 'name' => $r['name'], 'slug' => $r['slug'], 'icon' => $r['icon']];
    return $m;
}
function projects_list(bool $admin): never {
    [$page, $per, $off] = page_params(9);
    $w = []; $p = [];
    if (!$admin) $w[] = "p.status = 'published'";
    elseif (in_array($_GET['status'] ?? '', ['draft', 'published'], true)) { $w[] = 'p.status = ?'; $p[] = $_GET['status']; }
    if (!empty($_GET['category'])) { $w[] = 'c.slug = ?'; $p[] = (string)$_GET['category']; }
    if (!empty($_GET['featured'])) $w[] = 'p.is_featured = 1';
    if (!empty($_GET['q'])) {
        $like = '%' . addcslashes(mb_substr((string)$_GET['q'], 0, 100), '%_\\') . '%';
        $w[] = '(p.title LIKE ? OR p.short_description LIKE ?)'; array_push($p, $like, $like);
    }
    $where = $w ? ' WHERE ' . implode(' AND ', $w) : '';
    $cnt = db()->prepare('SELECT COUNT(*) FROM projects p LEFT JOIN categories c ON c.id = p.category_id' . $where);
    $cnt->execute($p);
    $total = (int)$cnt->fetchColumn();
    $st = db()->prepare(PROJECT_SELECT . $where . ' ORDER BY p.display_order, p.created_at DESC LIMIT ' . $per . ' OFFSET ' . $off);
    $st->execute($p);
    $rows = $st->fetchAll();
    $techs = project_techs(array_column($rows, 'id'));
    foreach ($rows as &$r) { $r = shape($r, PROJECT_F); $r['technologies'] = $techs[$r['id']] ?? []; unset($r['full_description']); }
    ok($rows, 'OK', 200, ['page' => $page, 'per_page' => $per, 'total' => $total, 'total_pages' => (int)ceil($total / $per)]);
}
function project_full(string $field, $val, bool $admin): array {
    $st = db()->prepare(PROJECT_SELECT . " WHERE p.$field = ?" . ($admin ? '' : " AND p.status = 'published'"));
    $st->execute([$val]);
    $r = $st->fetch();
    if (!$r) throw new ApiError('Project not found', 404);
    $r = shape($r, PROJECT_F);
    $r['technologies'] = project_techs([$r['id']])[$r['id']] ?? [];
    $im = db()->prepare('SELECT id, path, alt_text, display_order FROM project_images WHERE project_id = ? ORDER BY display_order, id');
    $im->execute([$r['id']]);
    $r['images'] = $im->fetchAll();
    return $r;
}
function project_show(string $slug): never { ok(project_full('slug', $slug, false)); }
function project_admin_show(int $id): never { ok(project_full('id', $id, true)); }
function project_save(?int $id): never {
    $in = input();
    $old = null;
    if ($id !== null) { $old = project_full('id', $id, true); }
    $d = clean(PROJECT_F, ['title', 'short_description'], $in, $id !== null);
    if (!empty($d['thumbnail']) && !str_starts_with($d['thumbnail'], 'uploads/')) throw new ApiError('Validation failed', 422, ['thumbnail' => 'Invalid file path']);
    if ($id === null) $d['slug'] = unique_slug('projects', slugify((string)($in['slug'] ?? $d['title'])), null);
    elseif (!empty($in['slug'])) $d['slug'] = unique_slug('projects', slugify((string)$in['slug']), $id);
    try {
        if ($id === null) {
            $cols = array_keys($d);
            db()->prepare('INSERT INTO projects (`' . implode('`,`', $cols) . '`) VALUES (' . implode(',', array_fill(0, count($cols), '?')) . ')')->execute(array_values($d));
            $id = (int)db()->lastInsertId(); $created = true;
        } elseif ($d) {
            db()->prepare('UPDATE projects SET ' . implode(',', array_map(fn($k) => "`$k` = ?", array_keys($d))) . ' WHERE id = ?')->execute([...array_values($d), $id]);
        }
        if (array_key_exists('technology_ids', $in))
            sync_m2m(['table' => 'project_technologies', 'key' => 'project_id', 'other' => 'technology_id'], $id, $in['technology_ids']);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') throw new ApiError('Invalid category or technology', 409);
        throw $e;
    }
    if ($old && array_key_exists('thumbnail', $d) && $old['thumbnail'] && $old['thumbnail'] !== $d['thumbnail']) delete_file($old['thumbnail']);
    log_activity(isset($created) ? 'create' : 'update', 'project', $id, $d['title'] ?? $old['title'] ?? null);
    ok(project_full('id', $id, true), isset($created) ? 'Project created successfully' : 'Project updated successfully', isset($created) ? 201 : 200);
}
function project_delete(int $id): never {
    $p = project_full('id', $id, true);
    foreach ($p['images'] as $i) delete_file($i['path']);
    delete_file($p['thumbnail']);
    db()->prepare('DELETE FROM projects WHERE id = ?')->execute([$id]);
    log_activity('delete', 'project', $id, $p['title']);
    ok(null, 'Project deleted successfully');
}
