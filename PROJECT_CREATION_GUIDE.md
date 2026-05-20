# Laravel + Vue Multi-Tenant Project

Simple step-by-step commands.

## Important first (avoid confusion)

There are 2 different cases:

1. Existing project already downloaded
- use `composer install` inside `backend/`
- use `npm install` inside `frontend/`

2. New project create from zero
- use `composer create-project ...`

If terminal says `composer: command not found`, fix Composer first (step below), then run create command.

## Critical: why `tenant_*` MySQL databases were missing (read once)

**Symptom:** Company registration works — you see new rows in the **central** `tenants` (and `domains`) table — but **no** separate MySQL database like `tenant_acme` appears, and tenant migrations never run.

**Root cause:** The jobs that **create** the tenant database and **migrate** it are **not** registered by Composer’s default Stancl package alone. They are wired in **your application’s** `App\Providers\TenancyServiceProvider`, which listens for `TenantCreated` and runs:

- `Stancl\Tenancy\Jobs\CreateDatabase`
- `Stancl\Tenancy\Jobs\MigrateDatabase`

If Laravel **never loads** `App\Providers\TenancyServiceProvider`, those listeners never run. Stancl’s own `TenancyServiceProvider` (from the package) mainly loads config, commands, and assets — it does **not** replace this app-level listener setup.

**Fix:** Register your app provider in `backend/config/app.php` inside the `'providers'` array:

```php
App\Providers\TenancyServiceProvider::class,
```

You do **not** need to change `TenantRegistrationController` or tenant routes for this specific bug — the missing piece is **bootstrapping the tenant lifecycle** by loading that provider.

After fixing, register a new company (or delete the broken tenant row first if you retry the same slug) and check MySQL: `SHOW DATABASES LIKE 'tenant_%';`

## 0) Install required software

Install these first:

- PHP 8.1+
- Composer
- Node.js 18+ and npm
- MySQL 8+

Check versions:

```bash
php -v
composer -V
node -v
npm -v
mysql --version
```

If `composer` command is not found:

```bash
brew install composer
composer -V
```

If still not found, use full path once:

```bash
/opt/homebrew/bin/composer -V
```

And use same full path in commands:

```bash
/opt/homebrew/bin/composer create-project laravel/laravel backend
```

## 1) Create main project folder

```bash
mkdir laravelvue
cd laravelvue
```

## 2) Create backend folder (Laravel 10)

Run from `laravelvue` folder:

```bash
composer create-project laravel/laravel:^10.0 backend
cd backend
composer require laravel/sanctum stancl/tenancy
php artisan tenancy:install
```

Why:

- `laravel/sanctum` -> login/auth tokens
- `stancl/tenancy` -> tenant by subdomain + tenant DB

Important:

- `php artisan tenancy:install` creates tenancy setup files and central migrations for `tenants` and `domains`.
- If you skip this, domain/tenant migration will look incomplete.

**Right after install — register your app’s tenancy provider (required):**

1. Open `backend/config/app.php`.
2. In the `'providers'` array, ensure this line exists (with your other `App\Providers\...` entries):

```php
App\Providers\TenancyServiceProvider::class,
```

Without this, `Tenant::create()` can still save to the central DB, but **`tenant_{slug}` will not be created** because `CreateDatabase` / `MigrateDatabase` never attach to `TenantCreated`.

3. Clear caches when you change providers or config:

```bash
cd backend
php artisan optimize:clear
```

## 3) Create frontend folder (Vue 3)

Go back to root and create frontend:

```bash
cd ..
npm create vite@latest frontend -- --template vue
cd frontend
npm install
npm install axios vue@^3 vue-router@^4
```

Why:

- `axios` -> call backend API
- `vue-router` -> frontend pages/routes

Version check:

```bash
cd ../backend && php artisan --version
cd ../frontend && npm list vue
```

Expected:

- Laravel Framework 10.x
- vue 3.x

## 4) Final folder structure should be

```text
laravelvue/
  backend/
  frontend/
```

## 5) Backend file changes (what to edit)

Now edit these files in `backend/`:

0. `config/app.php` (easy to forget on a new project)
- Add `App\Providers\TenancyServiceProvider::class` to the `'providers'` array.
- **Why:** This provider registers `TenantCreated` → create MySQL DB + run `database/migrations/tenant`. See **Critical** section at the top of this guide.

1. `.env`
- set central DB credentials
- set tenant DB credentials
- set central domains

Example:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=saas_central
DB_USERNAME=root
DB_PASSWORD=your_password

TENANT_DB_USERNAME=root
TENANT_DB_PASSWORD=your_password

CENTRAL_DOMAINS=localhost,127.0.0.1,lvh.me
```

2. `config/database.php`
- keep central mysql connection
- add tenant template connection if missing

3. `config/tenancy.php`
- central domains
- tenant db prefix/template connection

4. `routes/api.php`
- add central routes
- example: company registration

5. `routes/tenant.php`
- add tenant routes
- example: tenant login/register/projects CRUD

6. `app/Http/Controllers/Central/TenantRegistrationController.php`
- create tenant
- create domain
- set tenant database

7. `app/Http/Controllers/Tenant/AuthController.php`
- tenant login/register/logout

8. `app/Http/Controllers/Tenant/ProjectController.php`
- tenant project CRUD

Do not remove these backend items:

- `backend/routes/tenant.php`
- `backend/config/tenancy.php`
- `backend/database/migrations/2019_09_15_000010_create_tenants_table.php`
- `backend/database/migrations/2019_09_15_000020_create_domains_table.php`
- `backend/database/migrations/tenant/` (full folder)

If these are deleted, tenancy and tenant migrations will fail.

## 6) Frontend file changes (what to edit)

Now edit these files in `frontend/`:

1. `src/main.js`
- mount app

2. `src/router/index.js`
- add central and tenant routes

3. `src/composables/useTenantApp.js`
- detect hostname
- set API base URL (`:8000`)

4. `src/modules/central/pages/CompanyRegistrationPage.vue`
- company registration form

5. `src/modules/tenant/pages/TenantLoginPage.vue`
- tenant login form

6. `src/modules/tenant/pages/TenantRegisterPage.vue`
- tenant user register form

7. `src/modules/tenant/pages/TenantDashboardPage.vue`
- tenant dashboard / projects list

## 7) Run backend

Open terminal 1:

```bash
cd laravelvue/backend
composer install
php artisan migrate
php artisan tenants:migrate
php artisan serve --host=0.0.0.0 --port=8000
```

Migration meaning:

- `php artisan migrate` -> central DB tables (includes `tenants`, `domains`)
- `php artisan tenants:migrate` -> tenant DB tables from `database/migrations/tenant`

## 8) Run frontend

Open terminal 2:

```bash
cd laravelvue/frontend
npm install
npm run dev
```

## 9) Open in browser

- Central frontend: `http://lvh.me:5173`
- Central backend: `http://lvh.me:8000`
- Tenant example frontend: `http://acme.lvh.me:5173`
- Tenant example backend: `http://acme.lvh.me:8000`

## 10) Quick repeat commands (copy-paste)

```bash
mkdir laravelvue && cd laravelvue
composer create-project laravel/laravel:^10.0 backend
npm create vite@latest frontend -- --template vue
cd backend && composer require laravel/sanctum stancl/tenancy && php artisan tenancy:install
cd ../frontend && npm install && npm install axios vue@^3 vue-router@^4
```

Then edit files listed in step 5 and step 6 (especially `config/app.php` → `TenancyServiceProvider`).

## 11) Troubleshooting: register works but tenant DB not created

If company register API returns success but tenant DB is not created, check these in order.

1) **Most common fix:** `App\Providers\TenancyServiceProvider` in `config/app.php`

- Open `backend/config/app.php` and confirm **`App\Providers\TenancyServiceProvider::class`** is in the `'providers'` array.
- If it is missing, central `tenants` rows can still be created, but **`CreateDatabase` never runs** (see **Critical** section at the top).
- After adding: `php artisan optimize:clear`

2) Check tenant events/provider file content

- file must exist: `backend/app/Providers/TenancyServiceProvider.php`
- in `TenancyServiceProvider`, `TenantCreated` should run:
  - `Jobs\CreateDatabase::class`
  - `Jobs\MigrateDatabase::class`

3) Check MySQL permission for DB user

Your MySQL user must have create database permission.

Example SQL (run in MySQL):

```sql
SHOW GRANTS FOR 'root'@'localhost';
```

If using non-root user, grant create privilege on your server as needed.

4) Check `.env` tenant DB credentials

In `backend/.env`, verify:

```env
DB_CONNECTION=central
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=saas_central
DB_USERNAME=...
DB_PASSWORD=...

TENANT_DB_HOST=127.0.0.1
TENANT_DB_PORT=3306
TENANT_DB_USERNAME=...
TENANT_DB_PASSWORD=...
TENANCY_TEMPLATE_CONNECTION=mysql
```

Then clear config cache:

```bash
cd backend
php artisan optimize:clear
```

5) Check central and tenant migrations

```bash
cd backend
php artisan migrate
php artisan tenants:migrate
```

6) Check logs after registration request

```bash
cd backend
tail -f storage/logs/laravel.log
```

Look for database create/connection errors.

## 12) Why it looks “wrong”: central `users` vs tenant DB (read this)

The documentation is not saying “all users go to tenant DB always”. This app has **two different registrations**.

### A) Company registration (central) — `POST /api/tenants/register`

Called only from a **central** host (example: `http://lvh.me:8000/api/tenants/register`).

What the backend really does (see `backend/app/Http/Controllers/Central/TenantRegistrationController.php`):

1. `Tenant::create(...)` — saves one row in the **central** database table `tenants` (and custom fields in the `data` JSON column).
2. Laravel fires `TenantCreated`. Your `TenancyServiceProvider` runs **synchronously**:
   - `CreateDatabase` → must create MySQL database like `tenant_{subdomain}`
   - `MigrateDatabase` → runs migrations under `database/migrations/tenant`
3. `createDomain(...)` — saves subdomain in **central** table `domains`.
4. `$tenant->run(fn => User::create(...))` — this should create the **owner user inside the tenant database** (`tenant_{subdomain}.users`), not in central.

So after a **successful** company registration:

- Central DB: new rows in `tenants`, `domains`
- MySQL server: **new database** `tenant_{subdomain}` (or whatever prefix/config you use)
- Tenant DB: new row in `users` for the owner

If **no** `tenant_*` database appears, step 2 failed or never ran. The API should normally return **500**, not success — so also check browser DevTools **Network** for real HTTP status, not only the UI message.

Quick MySQL check:

```sql
SHOW DATABASES LIKE 'tenant_%';
```

### B) Tenant user registration (tenant) — `POST /api/register`

This route lives in `backend/routes/tenant.php` and uses `PreventAccessFromCentralDomains`.

That means:

- On **central** host (`lvh.me`) you should get **404** for tenant routes (by design).
- On **tenant** host (`acme.lvh.me`) the request initializes tenancy and writes users into **that tenant’s** `users` table.

### Why you might *think* data “went to central `users`”

- Laravel’s default **central** migration also creates a `users` table. That table exists even if you never put tenant users there. **Always check the database name** you selected in phpMyAdmin / MySQL client (central vs `tenant_xxx`).
- You might be testing with a client/tool still pointed at `lvh.me:8000` while expecting tenant isolation.
- If `$tenant->run()` cannot connect to the tenant database (database never created, wrong credentials, MySQL down), User creation should **error** — check `backend/storage/logs/laravel.log` right after the request.

### About `php artisan tenants:migrate` in the guide

After company registration, tenant migrations are already executed by the **`MigrateDatabase` job** when `TenantCreated` runs. The manual command is mainly for **repair** or **old tenants** that missed migration — not the main success path.

### If logs show `CreateDatabase ... TenantWithDatabase` type error

Your `App\Models\Tenant` must be:

- `implements Stancl\Tenancy\Contracts\TenantWithDatabase`
- `use Stancl\Tenancy\Database\Concerns\HasDatabase;`

If that `implements` / trait is missing, database creation can fail during `Tenant::create`.
