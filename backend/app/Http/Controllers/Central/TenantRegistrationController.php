<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Http\Requests\Central\StoreTenantRequest;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class TenantRegistrationController extends Controller
{
    public function store(StoreTenantRequest $request): JsonResponse
    {
        $subdomain = Str::slug($request->string('company_name')->toString());

        $tenant = Tenant::create([
            'id' => $subdomain,
            'company_name' => $request->string('company_name')->toString(),
            'owner_name' => $request->string('name')->toString(),
            'owner_email' => $request->string('email')->toString(),
            'tenancy_db_name' => "tenant_{$subdomain}",
        ]);

        $tenant->createDomain(['domain' => $subdomain]);

        $tenant->run(function () use ($request): void {
            User::create([
                'name' => $request->string('name')->toString(),
                'email' => $request->string('email')->toString(),
                'password' => $request->string('password')->toString(),
            ]);
        });

        return response()->json([
            'message' => 'Company created successfully.',
            'tenant' => [
                'id' => $tenant->id,
                'company_name' => $tenant->getAttribute('company_name'),
                'subdomain' => $subdomain,
                'database' => $tenant->getInternal('db_name'),
                'frontend_url' => $this->tenantFrontendUrl($subdomain, $request),
                'api_url' => $this->tenantApiUrl($subdomain, $request),
            ],
        ], 201);
    }

    private function tenantFrontendUrl(string $subdomain, StoreTenantRequest $request): string
    {
        $baseHost = $request->getHost() === '127.0.0.1' ? 'lvh.me' : $request->getHost();
        $scheme = env('FRONTEND_SCHEME', 'http');
        $port = env('FRONTEND_PORT', '5173');

        return "{$scheme}://{$subdomain}.{$baseHost}:{$port}";
    }

    private function tenantApiUrl(string $subdomain, StoreTenantRequest $request): string
    {
        $baseHost = $request->getHost() === '127.0.0.1' ? 'lvh.me' : $request->getHost();
        $scheme = $request->getScheme();
        $port = $request->getPort();
        $portSuffix = $port && ! in_array($port, [80, 443], true) ? ':' . $port : '';

        return "{$scheme}://{$subdomain}.{$baseHost}{$portSuffix}/api";
    }
}
