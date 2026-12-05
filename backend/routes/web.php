<?php

use App\Http\Controllers\GoogleReviewAuthController;
use App\Http\Controllers\MediaStreamController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

/** Repo-level / staging docroot videos (not always under backend/public/). */
Route::get('media/contact-video/{filename}', [MediaStreamController::class, 'contactVideo'])
    ->where('filename', '[A-Za-z0-9._-]+');
Route::get('media/hero-videos/{filename}', [MediaStreamController::class, 'heroVideo'])
    ->where('filename', '[A-Za-z0-9._-]+');

Route::get('google/callback', [GoogleReviewAuthController::class, 'callback'])
    ->name('google.callback');
