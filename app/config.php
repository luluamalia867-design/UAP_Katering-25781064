<?php
declare(strict_types=1);
$config = [
    'db_host' => getenv('DB_HOST') ?: '127.0.0.1',
    'db_port' => getenv('DB_PORT') ?: '3306',
    'db_name' => getenv('DB_NAME') ?: 'db_katering',
    'db_user' => getenv('DB_USER') ?: 'root',
    'db_pass' => getenv('DB_PASSWORD') ?: '',
    'ai_key' => getenv('OMNI_API_KEY') ?: '',
    'ai_model' => getenv('OMNI_MODEL') ?: '',
    'ai_url' => 'https://omni.ib-center.com/v1/chat/completions',
];
if (is_file(__DIR__ . '/config.local.php')) {
    $config = array_replace($config, require __DIR__ . '/config.local.php');
}
return $config;
