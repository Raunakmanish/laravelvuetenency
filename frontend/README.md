# Frontend

This is the separate Vue 3 frontend.

## Run

```bash
npm install
npm run dev
```

## Hosts

- Central frontend: `http://lvh.me:5173`
- Tenant frontend example: `http://acme.lvh.me:5173`

The app reads the current hostname and sends Axios requests to the same hostname on backend port `8000`.
