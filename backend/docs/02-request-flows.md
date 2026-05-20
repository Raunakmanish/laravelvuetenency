# Request Flows

## 1. Central company registration

Frontend request:

- `POST http://lvh.me:8000/api/tenants/register`

Frontend file:

- `frontend/src/App.vue`

Backend route:

- `backend/routes/api.php`

Backend controller:

- `App\Http\Controllers\Central\TenantRegistrationController`

Flow:

1. Vue sends `company_name`, owner name, email, and password.
2. Laravel converts company name into a slug.
3. The slug becomes the tenant ID and subdomain.
4. A central `tenants` row is inserted.
5. A central `domains` row is inserted.
6. `stancl/tenancy` runs `CreateDatabase` and `MigrateDatabase`.
7. A new MySQL tenant database is created.
8. The first owner user is inserted inside the tenant database.
9. The API returns:
   - tenant frontend URL
   - tenant API URL
   - tenant database name

## 2. Tenant login

Frontend request:

- `POST http://acme.lvh.me:8000/api/login`

Flow:

1. Frontend runs on `acme.lvh.me:5173`.
2. Axios sends login to the same host but API port `8000`.
3. `InitializeTenancyBySubdomain` resolves `acme`.
4. Laravel switches to the tenant database.
5. Login runs only against that tenant `users` table.
6. Sanctum token is returned.

## 3. Tenant user registration

Frontend request:

- `POST http://acme.lvh.me:8000/api/register`

Flow:

1. Tenant is resolved from hostname.
2. Email uniqueness is checked in that tenant DB.
3. User is inserted in that tenant DB only.
4. Token is returned.

## 4. Tenant project CRUD

Frontend requests:

- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/{id}`
- `DELETE /api/projects/{id}`

Flow:

1. Frontend adds the bearer token.
2. Backend resolves the tenant from subdomain.
3. `auth:sanctum` authenticates the tenant user.
4. `projects` queries run only in that tenant database.
