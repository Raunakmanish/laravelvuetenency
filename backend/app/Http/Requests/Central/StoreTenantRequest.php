<?php

namespace App\Http\Requests\Central;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Validator;
use Stancl\Tenancy\Database\Models\Domain;
use Stancl\Tenancy\Database\Models\Tenant;

class StoreTenantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'company_name' => ['required', 'string', 'min:2', 'max:80'],
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'email' => ['required', 'email', 'max:120'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $subdomain = Str::slug($this->input('company_name', ''));

            if ($subdomain === '') {
                $validator->errors()->add('company_name', 'Company name could not be converted into a valid subdomain.');
                return;
            }

            if (in_array($subdomain, config('tenancy.central_domains'), true)) {
                $validator->errors()->add('company_name', 'This company subdomain is reserved.');
            }

            if (Tenant::query()->whereKey($subdomain)->exists() || Domain::query()->where('domain', $subdomain)->exists()) {
                $validator->errors()->add('company_name', 'This company subdomain is already taken.');
            }
        });
    }
}
