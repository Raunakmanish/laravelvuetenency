# Code Map

## Backend routes

- `backend/routes/api.php`
  - central health
  - central company registration

- `backend/routes/tenant.php`
  - tenant health
  - tenant login
  - tenant register
  - tenant logout
  - tenant `projects` CRUD

## Backend controllers

- `backend/app/Http/Controllers/Central/TenantRegistrationController.php`
  - creates tenant
  - creates domain
  - sets tenant database name
  - seeds the first owner user

- `backend/app/Http/Controllers/Tenant/AuthController.php`
  - tenant auth

- `backend/app/Http/Controllers/Tenant/ProjectController.php`
  - tenant CRUD

## Backend config

- `backend/config/database.php`
  - MySQL central connection
  - MySQL tenant template connection

- `backend/config/tenancy.php`
  - tenant model
  - central domains
  - DB name prefix
  - tenant template connection

- `backend/config/cors.php`
  - allows frontend origins like `lvh.me:5173`

## Frontend files

- `frontend/src/App.vue`
  - whole UI flow
  - computes API base from hostname

- `frontend/src/main.js`
  - Vue mount

- `frontend/src/style.css`
  - styles

- `frontend/vite.config.js`
  - allows local subdomain hosts

## Tests

- `backend/tests/Feature/ApplicationSmokeTest.php`
  - central health endpoint smoke test
