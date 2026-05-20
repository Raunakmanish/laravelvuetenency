<?php

use App\Http\Controllers\Central\TenantRegistrationController;
use Illuminate\Support\Facades\Route;

foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->middleware('api')->group(function () {
        Route::get('/health', fn () => response()->json([
            'status' => 'ok',
            'scope' => 'central',
            'domain' => request()->getHost(),
        ]))->name('central.health');

        Route::post('/tenants/register', [TenantRegistrationController::class, 'store'])
            ->name('central.tenants.store');
    });
}
