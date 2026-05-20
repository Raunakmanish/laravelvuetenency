<?php

declare(strict_types=1);

use App\Http\Controllers\Tenant\AuthController;
use App\Http\Controllers\Tenant\ProjectController;
use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\InitializeTenancyBySubdomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

/*
|--------------------------------------------------------------------------
| Tenant Routes
|--------------------------------------------------------------------------
|
| Here you can register the tenant routes for your application.
| These routes are loaded by the TenantRouteServiceProvider.
|
| Feel free to customize them however you want. Good luck!
|
*/

Route::middleware([
    'web',
    InitializeTenancyBySubdomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::get('/', fn () => response()->json([
        'message' => 'Tenant backend is running.',
        'tenant' => tenant('id'),
        'frontend_url' => sprintf(
            '%s://%s:%s',
            env('FRONTEND_SCHEME', 'http'),
            request()->getHost(),
            env('FRONTEND_PORT', '5173')
        ),
    ]))->name('tenant.info');
});

Route::prefix('api')->middleware([
    'api',
    InitializeTenancyBySubdomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::get('/health', fn () => response()->json([
        'status' => 'ok',
        'scope' => 'tenant',
        'tenant' => tenant('id'),
    ]))->name('tenant.health');

    Route::post('/register', [AuthController::class, 'register'])->name('tenant.register');
    Route::post('/login', [AuthController::class, 'login'])->name('tenant.login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me'])->name('tenant.me');
        Route::post('/logout', [AuthController::class, 'logout'])->name('tenant.logout');
        Route::apiResource('projects', ProjectController::class);
    });
});
