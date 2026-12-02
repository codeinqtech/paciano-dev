<?php

return [
    /** Root folder for legacy static site images (PACIANO reference build). */
    'legacy_images_root' => env('PACIANO_LEGACY_IMAGES_ROOT', 'C:\\laragon\\www\\PACIANO\\src\\images'),

    /** Optional legacy contact video (MOV/MP4). */
    'legacy_contact_video' => env(
        'PACIANO_LEGACY_CONTACT_VIDEO',
        'C:\\laragon\\www\\PACIANO\\src\\videos\\contact-video.MOV',
    ),
];