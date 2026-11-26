<?php

return [

    /*
    | Publication statuses used by pages, sections, programs and announcements.
    */
    'statuses' => ['draft', 'published'],

    /*
    | Icon names the React frontend knows how to draw (see src/components/Icon.tsx).
    | The CMS only accepts these values for the "icon" field.
    */
    'icons' => [
        'logo', 'donate', 'member', 'partner', 'volunteer', 'forest',
        'species', 'people', 'sustainability', 'location', 'email',
    ],

    /*
    | Core pages used by the React website. They can be edited and unpublished,
    | but not deleted, so the public site always has its main routes.
    */
    'core_pages' => ['home', 'about', 'donate'],

    /*
    | Image uploads: allowed extensions and maximum size in kilobytes.
    */
    'upload_mimes' => ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    'upload_max_kb' => 4096,

];
