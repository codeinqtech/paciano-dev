<?php

use App\Http\Controllers\GoogleReviewAuthController;
use App\Http\Controllers\OpsCacheController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('google/callback', [GoogleReviewAuthController::class, 'callback'])
    ->name('google.callback');

Route::get('ops/clear-cache', [OpsCacheController::class, 'clearCache'])
    ->name('ops.clear-cache');
