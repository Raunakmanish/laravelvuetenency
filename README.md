# Multi-Tenant SaaS Monorepo

This workspace is now split into two folders:

- `backend/` Laravel 10 API with `stancl/tenancy`
- `frontend/` Vue 3 app using Axios

## Architecture

- Central frontend: `http://lvh.me:5173`
- Central backend API: `http://lvh.me:8000`
- Tenant frontend example: `http://acme.lvh.me:5173`
- Tenant backend API example: `http://acme.lvh.me:8000`

The backend uses MySQL for:

- the central database
- tenant databases created per company

## Run

Backend:

```bash
cd backend
php artisan serve --host=0.0.0.0 --port=8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Important note

The backend is configured for MySQL tenancy, so central migration and tenant creation need a real MySQL server plus a DB user that can create new databases.

## Docs

- [Backend overview](backend/README.md)
- [Project overview](backend/docs/01-project-overview.md)
- [Request flows](backend/docs/02-request-flows.md)
- [Code map](backend/docs/03-code-map.md)
- [Local setup](backend/docs/04-local-setup.md)
- [How to create this type of project](PROJECT_CREATION_GUIDE.md)
