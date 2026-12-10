<?php

return [

    'paths' => [
        'api/*',
        'sanctum/csrf-cookie',
    ],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_unique(array_filter(array_merge(

        // Docker and Production frontend origins
        [
            'http://paciano.com',
            'http://www.paciano.com',
            'https://paciano.com',
            'https://www.paciano.com',

            'https://paciano-dev.codeinq.com',
        ],

        // Local development origins
        env('APP_ENV') === 'local'
            ? [
                'http://localhost:5173',
                'http://127.0.0.1:5173',
                'http://localhost:3000',
                'http://127.0.0.1:3000',
                'http://paciano.com',
                'http://www.paciano.com',
                'https://paciano.com',
                'https://www.paciano.com',

                rtrim((string) config('app.frontend_url', ''), '/'),
            ]
            : [],

    )))),

    'allowed_origins_patterns' => env('APP_ENV') === 'local'
        ? [
            '#^https?://([a-z0-9-]+\.)?paciano-dev-develop\.test(?::\d+)?$#i',
        ]
        : [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];