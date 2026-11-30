# FacInfo — Frontend

React 18 + Vite + Tailwind CSS frontend for the FacInfo Factory Information System.

## Structure
- `src/components/` — `AppShell`, `Modal`, `AnimatedCounter`
- `src/context/` — `FactoryContext` (REST API synchronization & shared app state)
- `src/pages/` — Dashboard, Employees, Shifts, Machines, Production, Maintenance, Safety, Analytics, Settings, Login
- `src/services/` — `api.js` REST client for Spring Boot endpoints
- `src/assets/` & `src/styles/` — Static assets and style tokens

## Run Locally
```bash
cd frontend
npm install
npm run dev
```

By default, the frontend connects to `http://localhost:8080/api`. Override with `VITE_API_BASE_URL` in `frontend/.env` if needed.
