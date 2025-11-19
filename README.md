# FreshHarvest Organics

Monorepo containing the FreshHarvest Organics backend (Node/Express + PostgreSQL) and frontend (React 18 + CRA). The app provides an admin dashboard for managing products/orders and a customer experience for browsing, ordering, and tracking organic produce.

## Project Structure

- `backend/` – Express REST API, PostgreSQL data access, auth, and order/product management.
- `frontend/` – React client with routing, context-based auth/cart state, and reusable UI components.

## Getting Started

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Start backend (default :5000)
cd ../backend
npm run dev

# Start frontend (default :3000, proxies to backend)
cd ../frontend
npm start
```

Set the following env vars (see `backend/.env.example` if available):

- `DATABASE_URL` – PostgreSQL connection string
- `JWT_SECRET` – secret for auth tokens
- `CLIENT_URL` – e.g. `http://localhost:3000`

Frontend expects `REACT_APP_API_URL` to point at the backend (defaults to `http://localhost:5000/api`).

## Scripts

Frontend:

- `npm start` – CRA dev server
- `npm run build` – production bundle

Backend:

- `npm run dev` – start with nodemon
- `npm start` – production start

## Testing / Linting

- Frontend: `npm test`, `npm run build` (CI smoke)
- Backend: add your preferred test runner; ESLint/Prettier can be integrated as needed.

## Deployment

1. Build the frontend (`frontend/build` output).
2. Deploy backend to Node host (Render/Heroku/etc.) with PostgreSQL.
3. Serve frontend bundle via static hosting or from the backend (configure Express to serve `build/`).

## Notes

- Product images referenced in DB should live under `frontend/public/images`.
- Defaults fall back to `/images/placeholder-product.jpg`; keep that asset to avoid broken images.

