<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class AppShellController extends Controller
{
    public function __invoke(Request $request)
    {
        $tenant = tenant();

        return view('app', [
            'context' => [
                'mode' => $tenant ? 'tenant' : 'central',
                'tenant' => $tenant ? [
                    'id' => $tenant->id,
                    'company_name' => $tenant->getAttribute('company_name'),
                    'domain' => optional($tenant->domains()->first())->domain,
                ] : null,
                'host' => $request->getHost(),
                'scheme' => $request->getScheme(),
                'port' => $request->getPort(),
                'centralDomains' => config('tenancy.central_domains'),
            ],
        ]);
    }
}
