<?php

use Illuminate\Support\Facades\Route;

foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->middleware('web')->group(function () {
        Route::get('/', fn () => response()->json([
            'message' => 'Laravel tenancy backend is running.',
            'frontend_url' => env('FRONTEND_URL', 'http://lvh.me:5173'),
        ]));
    });
}
