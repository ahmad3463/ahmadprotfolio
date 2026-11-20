<?php
require dirname(__DIR__) . '/config/bootstrap.php';
foreach (['helpers', 'middleware', 'controllers'] as $d)
    foreach (glob(ROOT . "/$d/*.php") as $f) require $f;
require ROOT . '/routes/routes.php';
dispatch();
