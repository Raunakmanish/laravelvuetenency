# Local Setup

## 1. Configure MySQL

Create a central database, for example:

- `saas_central`

Use a MySQL user that can:

- connect to the central DB
- create new databases for tenants

## 2. Update backend `.env`

Important keys:

- `DB_DATABASE=saas_central`
- `DB_USERNAME=root`
- `DB_PASSWORD=...`
- `TENANT_DB_USERNAME=root`
- `TENANT_DB_PASSWORD=...`
- `CENTRAL_DOMAINS=localhost,127.0.0.1,lvh.me`

## 3. Run backend

```bash
cd backend
php artisan migrate
php artisan serve --host=0.0.0.0 --port=8000
```

## 4. Run frontend

```bash
cd frontend
npm install
npm run dev
```

## 5. Open

Central frontend:

- `http://lvh.me:5173`

After company creation, use the returned tenant frontend URL, for example:

- `http://acme-labs.lvh.me:5173`

## 6. What was verified here

Verified locally without MySQL dependency:

- backend route registration
- backend smoke test
- frontend dependency install

Not verified in this environment:

- `php artisan migrate` against your MySQL server
- real tenant MySQL database creation on registration
