# Veyra Orbital

Launch site for a fictional stay on a private station in low Earth orbit.

Requirements and the build order are in [REQUIREMENTS.md](./REQUIREMENTS.md) and [PLAN.md](./PLAN.md).

## Scripts

```bash
npm install
npm start        # http://localhost:5173
npm run build
npm run preview
```

The reserve form does not call the API yet. `server/` accepts `POST /api/reservations` and stores the request in PostgreSQL. Copy `server/.env.example` to `server/.env`, set `DATABASE_URL`, then run `npm start` inside `server/`. There is no crypto and no NFT issuance.
