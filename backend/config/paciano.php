<?php

return [
    /**
     * Secret for GET {APP_URL}/ops/clear-cache?token=… (see OpsCacheController).
     * Set a long random value in .env only; never commit the real token.
     */
    'ops_cache_clear_token' => env('OPS_CACHE_CLEAR_TOKEN', ''),

    /** Root folder for legacy static site images (PACIANO reference build). */
    'legacy_images_root' => env('PACIANO_LEGACY_IMAGES_ROOT', 'C:\\laragon\\www\\PACIANO\\src\\images'),

    /** Optional legacy contact video (MOV/MP4). */
    'legacy_contact_video' => env(
        'PACIANO_LEGACY_CONTACT_VIDEO',
        'C:\\laragon\\www\\PACIANO\\src\\videos\\contact-video.MOV',
    ),
];