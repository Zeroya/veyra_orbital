# Veyra Orbital

Launch site for a fictional week-long stay on a private station in low Earth orbit. First flights: 2031.

Requirements and the build order are in [REQUIREMENTS.md](./REQUIREMENTS.md) and [PLAN.md](./PLAN.md).

## Scripts

```bash
npm install
npm start        # http://localhost:5173
npm run build
npm run preview
```

Crypto and NFT issuance live in `server/`. That package has no pages.

```bash
npm install --prefix server
npm run typecheck --prefix server
```
