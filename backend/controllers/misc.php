<?php
function contact_submit(): never {
    $in = input();
    if (!empty($in['website'])) ok(null, 'Message sent', 201); // honeypot: pretend success
    rate_check('contact', 5, 3600);
    $e = [];
    $name = trim((string)($in['name'] ?? '')); $email = trim((string)($in['email'] ?? ''));
    $subject = trim((string)($in['subject'] ?? '')); $msg = trim((string)($in['message'] ?? ''));
    if ($name === '' || mb_strlen($name) > 120) $e['name'] = 'Name is required (max 120 characters)';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) $e['email'] = 'A valid email is required';
    if ($subject === '' || mb_strlen($subject) > 200) $e['subject'] = 'Subject is required (max 200 characters)';
    if (mb_strlen($msg) < 10 || mb_strlen($msg) > 5000) $e['message'] = 'Message must be 10–5000 characters';
    if ($e) throw new ApiError('Please correct the highlighted fields', 422, $e);
    db()->prepare('INSERT INTO contact_messages (name, email, subject, message, ip_hash) VALUES (?,?,?,?,?)')->execute([$name, $email, $subject, $msg, ip_hash()]);
    rate_hit('contact');
    $to = (string)db()->query("SELECT setting_value FROM website_settings WHERE setting_key='contact_email'")->fetchColumn();
    if (filter_var($to, FILTER_VALIDATE_EMAIL)) {
        $strip = fn($s) => str_replace(["\r", "\n"], ' ', $s); // header-injection safe
        @mail($to, '[Portfolio] ' . $strip($subject), "From: $name <$email>\n\n$msg", 'Reply-To: ' . $strip($email) . "\r\nContent-Type: text/plain; charset=utf-8");
    }
    ok(null, 'Thank you! Your message has been sent.', 201);
}
function messages_list(): never {
    [$page, $per, $off] = page_params(15);
    $w = []; $p = [];
    if (!empty($_GET['q'])) {
        $like = '%' . addcslashes(mb_substr((string)$_GET['q'], 0, 100), '%_\\') . '%';
        $w[] = '(name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)'; array_push($p, $like, $like, $like, $like);
    }
    if (isset($_GET['unread'])) $w[] = 'is_read = 0';
    $where = $w ? ' WHERE ' . implode(' AND ', $w) : '';
    $c = db()->prepare('SELECT COUNT(*) FROM contact_messages' . $where); $c->execute($p);
    $total = (int)$c->fetchColumn();
    $st = db()->prepare('SELECT id, name, email, subject, message, is_read, created_at FROM contact_messages' . $where . ' ORDER BY created_at DESC LIMIT ' . $per . ' OFFSET ' . $off);
    $st->execute($p);
    $rows = array_map(fn($r) => ['is_read' => (bool)$r['is_read']] + $r, $st->fetchAll());
    ok($rows, 'OK', 200, ['page' => $page, 'per_page' => $per, 'total' => $total, 'total_pages' => (int)ceil($total / $per)]);
}
function message_update(int $id): never {
    $in = input();
    $st = db()->prepare('UPDATE contact_messages SET is_read = ? WHERE id = ?');
    $st->execute([filter_var($in['is_read'] ?? true, FILTER_VALIDATE_BOOLEAN) ? 1 : 0, $id]);
    ok(null, 'Message updated');
}
function message_delete(int $id): never {
    $st = db()->prepare('DELETE FROM contact_messages WHERE id = ?'); $st->execute([$id]);
    if (!$st->rowCount()) throw new ApiError('Not found', 404);
    log_activity('delete', 'message', $id);
    ok(null, 'Message deleted');
}
function settings_get(): never {
    ok(db()->query('SELECT setting_key, setting_value FROM website_settings')->fetchAll(PDO::FETCH_KEY_PAIR));
}
function settings_update(): never {
    $in = input();
    $known = db()->query('SELECT setting_key FROM website_settings')->fetchAll(PDO::FETCH_COLUMN);
    $old = db()->query('SELECT setting_key, setting_value FROM website_settings')->fetchAll(PDO::FETCH_KEY_PAIR);
    $media = ['profile_image', 'logo', 'favicon', 'cv_file'];
    $e = [];
    foreach ($in as $k => $v) {
        if (!in_array($k, $known, true)) continue;
        $v = trim((string)$v);
        if (mb_strlen($v) > 5000) $e[$k] = 'Too long';
        elseif (str_ends_with($k, '_url') && $v !== '' && !preg_match('#^https?://#i', $v)) $e[$k] = 'Invalid URL';
        elseif ($k === 'contact_email' && $v !== '' && !filter_var($v, FILTER_VALIDATE_EMAIL)) $e[$k] = 'Invalid email';
        elseif (in_array($k, $media, true) && $v !== '' && !str_starts_with($v, 'uploads/')) $e[$k] = 'Invalid file path';
        elseif ($k === 'default_theme' && !in_array($v, ['dark', 'light'], true)) $e[$k] = 'Invalid theme';
        elseif ($k === 'availability_status' && !in_array($v, ['available', 'limited', 'unavailable'], true)) $e[$k] = 'Invalid status';
        else $clean[$k] = $v;
    }
    if ($e) throw new ApiError('Validation failed', 422, $e);
    $st = db()->prepare('UPDATE website_settings SET setting_value = ? WHERE setting_key = ?');
    foreach ($clean ?? [] as $k => $v) {
        $st->execute([$v, $k]);
        if (in_array($k, $media, true) && !empty($old[$k]) && $old[$k] !== $v) delete_file($old[$k]);
    }
    log_activity('update', 'settings', null, implode(',', array_keys($clean ?? [])));
    settings_get();
}
function stats(): never {
    $q = fn($s) => (int)db()->query($s)->fetchColumn();
    ok([
        'projects_total' => $q('SELECT COUNT(*) FROM projects'),
        'projects_published' => $q("SELECT COUNT(*) FROM projects WHERE status='published'"),
        'projects_draft' => $q("SELECT COUNT(*) FROM projects WHERE status='draft'"),
        'projects_featured' => $q('SELECT COUNT(*) FROM projects WHERE is_featured=1'),
        'messages_total' => $q('SELECT COUNT(*) FROM contact_messages'),
        'messages_unread' => $q('SELECT COUNT(*) FROM contact_messages WHERE is_read=0'),
        'recent_activity' => db()->query('SELECT l.id, l.action, l.entity, l.entity_id, l.details, l.created_at, a.name AS admin_name FROM activity_logs l LEFT JOIN admins a ON a.id=l.admin_id ORDER BY l.id DESC LIMIT 10')->fetchAll(),
    ]);
}
function upload_create(): never {
    $f = $_FILES['file'] ?? null;
    if (!$f || is_array($f['error'])) throw new ApiError('No file uploaded', 400);
    if ($f['error'] !== UPLOAD_ERR_OK) throw new ApiError($f['error'] === UPLOAD_ERR_INI_SIZE ? 'File too large' : 'Upload failed', 400);
    $kind = $_POST['kind'] ?? 'image';
    $rules = ['image' => [5 * 1048576, ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'], 'images'],
              'document' => [10 * 1048576, ['application/pdf' => 'pdf'], 'documents']];
    if (!isset($rules[$kind])) throw new ApiError('Invalid upload kind', 422);
    [$max, $types, $dir] = $rules[$kind];
    if ($f['size'] > $max) throw new ApiError('File too large (max ' . ($max / 1048576) . ' MB)', 413);
    if (!is_uploaded_file($f['tmp_name'])) throw new ApiError('Invalid upload', 400);
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    if (!isset($types[$mime]) || ($kind === 'image' && !@getimagesize($f['tmp_name']))) throw new ApiError('File type not allowed', 415);
    $abs = ROOT . '/uploads/' . $dir;
    if (!is_dir($abs)) mkdir($abs, 0755, true);
    $name = bin2hex(random_bytes(16)) . '.' . $types[$mime];
    if (!move_uploaded_file($f['tmp_name'], "$abs/$name")) throw new ApiError('Could not save file', 500);
    $path = "uploads/$dir/$name";
    $out = ['path' => $path];
    if (!empty($_POST['project_id']) && $kind === 'image') {
        $pid = (int)$_POST['project_id'];
        $o = db()->prepare('SELECT COALESCE(MAX(display_order),0)+1 FROM project_images WHERE project_id=?'); $o->execute([$pid]);
        try {
            db()->prepare('INSERT INTO project_images (project_id, path, alt_text, display_order) VALUES (?,?,?,?)')
                ->execute([$pid, $path, mb_substr((string)($_POST['alt_text'] ?? ''), 0, 200) ?: null, (int)$o->fetchColumn()]);
        } catch (PDOException $e) { delete_file($path); throw new ApiError('Project not found', 404); }
        $out['id'] = (int)db()->lastInsertId();
    }
    ok($out, 'File uploaded', 201);
}
function upload_delete(int $id): never {
    $st = db()->prepare('SELECT path FROM project_images WHERE id = ?'); $st->execute([$id]);
    $path = $st->fetchColumn();
    if (!$path) throw new ApiError('Not found', 404);
    db()->prepare('DELETE FROM project_images WHERE id = ?')->execute([$id]);
    delete_file($path);
    ok(null, 'Image deleted');
}

function sitemap_xml(): never {
    $base = rtrim((string)(db()->query("SELECT setting_value FROM website_settings WHERE setting_key='website_url'")->fetchColumn() ?: 'https://ahmadkhan.tech'), '/');
    header('Content-Type: application/xml; charset=utf-8');
    $urls = [];
    foreach (['', '/about', '/services', '/projects', '/experience', '/skills', '/contact'] as $p) $urls[] = [$base . $p, null];
    foreach (db()->query("SELECT slug, updated_at FROM projects WHERE status='published'") as $r) $urls[] = [$base . '/projects/' . $r['slug'], substr($r['updated_at'], 0, 10)];
    echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach ($urls as [$loc, $mod]) echo '<url><loc>' . htmlspecialchars($loc, ENT_XML1) . '</loc>' . ($mod ? "<lastmod>$mod</lastmod>" : '') . '</url>';
    echo '</urlset>';
    exit;
}
