# Veyra Orbital — delivery plan

Launch site for a fictional low-Earth-orbit stay. Work proceeds one feature block at a time. Each block is its own branch and pull request into `main`. Do not squash. When a block is done, mark it here in the commit that finishes it.

The product requirements and engineering rules live in [REQUIREMENTS.md](./REQUIREMENTS.md).

## How we ship a block

1. From the latest `main`, create a branch named after the block, for example `feat/design-system`.
2. Build only that block. Commits stay on this branch.
3. Check it at 375px and at a desktop width, including `prefers-reduced-motion` when the block animates.
4. `npm run build` must pass.
5. Commit on the branch, and flip the checkbox below to `[x]` in the commit that finishes the block.
6. Push the branch, open a pull request into `main`, then merge that pull request. Merge commits stay intact. Do not squash.
7. Do not push secrets.

## Foundation

- [x] Delivery plan (this file)
- [x] Requirements and project rules
- [x] Vite + TypeScript, Create React App removed
- [x] Tailwind, React Three Fiber, and React Router installed
- [x] Crypto and NFTs removed from the product. They are out of scope.

## Feature blocks

Each item is one pull request. Do not start the next block inside the previous pull request.

- [x] **Design system.** Black ink on white. Tight grotesque. The station sits on a black field.
- [x] **Shell.** Header, wordmark, and routes for the landing page and `/reserve`.
- [x] **Landing.** Editorial split: “The orbital retreat” and two reserve actions on the left. A downloaded wheel station turns on the right. Reduced motion holds it still.
- [x] **FAQ.** Real objections (duration, training, safety, what “reserve” means). Accordion, keyboard operable.
- [ ] **Reserve form.** Steps: mission date, cabin, guest details, confirmation. Client validation. Idle, submitting, error, and success states. Submission can be stubbed until the API commit. No payment.
- [ ] **API.** Node.js + PostgreSQL. `POST /api/reservations` validates with Zod and stores the request. Schema and `.env.example` included. No passwords or connection strings in git.
- [ ] **Wire the form.** The reserve flow calls the API. Success shows the reference code returned by the server. Errors stay on the form.
- [ ] **Hardening.** Pass from 375px to 1920px, keyboard and contrast, lazy-load the 3D scene, and check that mobile does not boot Three.js on first paint.
- [ ] **AI notes.** `AI_NOTES.md` for the submission: tools used, key prompts, mistakes, and what was written by hand.
- [ ] **Deploy.** Public frontend URL and a reachable API + database. Put the live URL in the README.

## Decisions already made

- **Stack.** Vite, React, TypeScript, Tailwind. Create React App does not meet the brief.
- **Motion.** CSS, and the station's own turn in the 3D scene. Add a motion library only if a later block cannot be done cleanly without it.
- **3D.** `@react-three/fiber`, `@react-three/drei`, `three`. One downloaded wheel station, turning. Not a model built from primitives.
- **Routing.** `react-router-dom`. Landing at `/`, reserve at `/reserve`.
- **Validation.** Zod on the server and on the client, shared shapes where practical.
- **Data.** One `reservations` table. The API returns a short reference code. There is no card checkout, no user account, and no crypto.
- **Copy.** English. Fictional. “Reserve” means a request for a seat.
- **Hosting, chosen at deploy time.** Frontend on a static host, API on Railway (or equivalent), Postgres on Neon.

## Suggested commit subjects

- `docs: add the delivery plan`
- `docs: add project requirements and engineering rules`
- `chore: move the app from Create React App to Vite and TypeScript`
- `chore: add Tailwind, motion, 3D, and routing libraries`
- `docs: take crypto and NFTs out of the product`
- `feat: replace the site with the orbital retreat and a turning station`
- `feat: add the FAQ`
- `feat: add the reserve flow`
- `feat: add the reservations API`
- `feat: persist reserve submissions`
- `fix: harden responsive layout, motion, and performance`
- `docs: record the AI workflow`
- `chore: document the public deployment`
