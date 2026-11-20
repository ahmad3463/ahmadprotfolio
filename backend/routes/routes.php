<?php
$R = [];
function route(string $m, string $p, callable $h, bool $admin = false): void {
    global $R;
    $R[] = [$m, '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>[^/]+)', $p) . '$#', $h, $admin];
}
function dispatch(): void {
    global $R;
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $path = rtrim(substr($path, strpos($path, '/api') + 4), '/') ?: '/';
    $m = $_SERVER['REQUEST_METHOD'];
    if ($m === 'OPTIONS') { http_response_code(204); exit; }
    foreach ($R as [$rm, $re, $h, $admin]) {
        if ($rm === $m && preg_match($re, $path, $mt)) {
            $args = array_filter($mt, 'is_string', ARRAY_FILTER_USE_KEY);
            if ($admin) admin_required(); elseif ($m === 'GET') header('Cache-Control: public, max-age=60');
            $h($args);
            return;
        }
    }
    throw new ApiError('Endpoint not found', 404);
}

// Auth
route('POST', '/auth/login', fn() => auth_login());
route('POST', '/auth/logout', fn() => auth_logout());
route('GET', '/auth/me', fn() => auth_me());

// Projects
route('GET', '/projects', fn() => projects_list(false));
route('GET', '/projects/{slug}', fn($a) => project_show($a['slug']));
route('GET', '/admin/projects', fn() => projects_list(true), true);
route('GET', '/admin/projects/{id}', fn($a) => project_admin_show((int)$a['id']), true);
route('POST', '/admin/projects', fn() => project_save(null), true);
route('PUT', '/admin/projects/{id}', fn($a) => project_save((int)$a['id']), true);
route('DELETE', '/admin/projects/{id}', fn($a) => project_delete((int)$a['id']), true);

// Simple resources: public GET + admin CRUD
foreach (['categories' => 'categories', 'technologies' => 'technologies', 'skills' => 'skills',
          'skill-categories' => 'skill_categories', 'experience' => 'experiences', 'services' => 'services'] as $path => $key) {
    route('GET', "/$path", fn() => res_list($key, false));
    route('GET', "/admin/$path", fn() => res_list($key, true), true);
    route('POST', "/admin/$path", fn() => res_save($key, null), true);
    route('PUT', "/admin/$path/{id}", fn($a) => res_save($key, (int)$a['id']), true);
    route('DELETE', "/admin/$path/{id}", fn($a) => res_delete($key, (int)$a['id']), true);
}

// Contact + messages
route('POST', '/contact', fn() => contact_submit());
route('GET', '/admin/messages', fn() => messages_list(), true);
route('PUT', '/admin/messages/{id}', fn($a) => message_update((int)$a['id']), true);
route('DELETE', '/admin/messages/{id}', fn($a) => message_delete((int)$a['id']), true);

// Settings, stats, uploads
route('GET', '/settings', fn() => settings_get());
route('PUT', '/admin/settings', fn() => settings_update(), true);
route('GET', '/admin/stats', fn() => stats(), true);
route('POST', '/admin/upload', fn() => upload_create(), true);
route('DELETE', '/admin/upload/{id}', fn($a) => upload_delete((int)$a['id']), true);
route('GET', '/sitemap.xml', fn() => sitemap_xml());
