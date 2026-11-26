<?php

use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\AnnouncementController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PageController;
use App\Http\Controllers\Api\ProgramController;
use App\Http\Controllers\Api\SiteSettingController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Haribon CMS API  (every URL below starts with /api)
|--------------------------------------------------------------------------
*/

// ---------- Public, read-only (published content only) ----------
Route::get('/pages', [PageController::class, 'index']);
Route::get('/pages/{slug}', [PageController::class, 'show']);
Route::get('/programs', [ProgramController::class, 'index']);
Route::get('/announcements', [AnnouncementController::class, 'index']);
Route::get('/announcements/{id}', [AnnouncementController::class, 'show'])->whereNumber('id');
Route::get('/settings', [SiteSettingController::class, 'index']);

// ---------- Authentication (Sanctum SPA cookies) ----------
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);
});

// ---------- Administrator CMS (login + is_admin required) ----------
Route::prefix('admin')->as('admin.')->middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/stats', Admin\DashboardController::class);

    Route::apiResource('pages', Admin\PageController::class);
    Route::post('/pages/{page}/sections', [Admin\PageSectionController::class, 'store']);
    Route::put('/sections/{section}', [Admin\PageSectionController::class, 'update']);
    Route::delete('/sections/{section}', [Admin\PageSectionController::class, 'destroy']);

    Route::apiResource('programs', Admin\ProgramController::class);
    Route::apiResource('announcements', Admin\AnnouncementController::class);

    Route::get('/media', [Admin\MediaController::class, 'index']);
    Route::post('/media', [Admin\MediaController::class, 'store']);
    Route::put('/media/{media}', [Admin\MediaController::class, 'update']);
    Route::delete('/media/{media}', [Admin\MediaController::class, 'destroy']);

    Route::get('/settings', [Admin\SiteSettingController::class, 'index']);
    Route::put('/settings', [Admin\SiteSettingController::class, 'update']);
});
