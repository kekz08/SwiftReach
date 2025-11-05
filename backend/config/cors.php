<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie', 'user/*'],
    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    'allowed_origins' => ['*'], // Allow all origins for mobile development
    // If you want to restrict later, add specific origins:
    // 'allowed_origins' => [
    //     'http://localhost:8081',
    //     'http://127.0.0.1:8081',
    //     'http://localhost:3000',
    //     'http://127.0.0.1:3000'
    // ],
    'allowed_origins_patterns' => [],
    'allowed_headers' => [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'X-CSRF-TOKEN',
        'Accept',
        'Origin'
    ],
    'exposed_headers' => [],
    'max_age' => 86400,
    'supports_credentials' => true,
]; 