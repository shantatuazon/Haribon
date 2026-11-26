<?php

use Illuminate\Support\Facades\Route;

// This Laravel app is an API for the React website. The public site and the
// CMS dashboard are served by Vite/React; see routes/api.php for the API.
Route::get('/', fn () => response()->json([
    'name' => config('app.name'),
    'message' => 'Haribon CMS API is running. Endpoints live under /api.',
]));
