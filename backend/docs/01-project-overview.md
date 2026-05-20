# Project Overview

## Folder split

This project is no longer a combined Laravel + Vue app in one runtime.

Now it is split into:

- `frontend/` Vue 3 UI
- `backend/` Laravel 10 API

## Backend role

The backend handles:

- tenant registration
- subdomain mapping
- MySQL tenant database creation
- tenant database migration
- tenant login and registration
- tenant CRUD

## Frontend role

The frontend handles:

- central company registration form
- tenant login form
- tenant user registration form
- tenant project CRUD UI

The frontend decides central mode or tenant mode based on the current hostname.

## Database model

### Central MySQL database

Stores:

- `tenants`
- `domains`
- default Laravel central tables

### Tenant MySQL databases

Each company gets its own MySQL database.

Example:

- company name: `Acme Labs`
- subdomain: `acme-labs`
- tenant database: `tenant_acme-labs`

## Tenancy strategy

The app uses `InitializeTenancyBySubdomain`, so:

- `lvh.me` is central
- `acme-lvh.me` style subdomain host is tenant

In this project we use:

- `lvh.me:5173` for frontend
- `lvh.me:8000` for backend
