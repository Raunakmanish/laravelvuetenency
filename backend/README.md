# Backend

This is the Laravel 10 backend API for the multi-tenant SaaS app.

## Stack

- Laravel 10
- `stancl/tenancy`
- Laravel Sanctum
- MySQL central database
- MySQL tenant database per company

## Responsibilities

- company registration on a central domain
- subdomain creation from company name
- tenant and domain records in the central DB
- tenant database creation
- tenant database migration
- tenant-side auth APIs
- tenant-side project CRUD APIs

## Main API hosts

- Central API: `http://lvh.me:8000/api`
- Tenant API example: `http://acme.lvh.me:8000/api`

## Run

```bash
php artisan serve --host=0.0.0.0 --port=8000
```

## Verification done

- `php artisan route:list`
- `php artisan test`

## Verification still dependent on your machine

`php artisan migrate` and actual tenant DB creation need a running MySQL server and valid credentials in `.env`.
