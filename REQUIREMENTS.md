# Veyra Orbital — requirements and rules

Working rules for the NexaPay full-stack test. The brief is fictional and is not used commercially. Delivery order is in [PLAN.md](./PLAN.md).

## Product

Veyra Orbital sells week-long stays on a private space station in low Earth orbit. First flights are in 2031. The reader is a wealthy, design-conscious traveller. The site should feel premium, calm, and cinematic. After about ten seconds they should want to reserve a seat.

The same product is a crypto system. A trip can be paid in crypto, and crypto can be invested in the program. Paying for a seat or investing creates a special NFT. There is still no card checkout.

This is our own design. Do not buy or clone a template. Do not build it in Framer, Webflow, or another no-code builder. Libraries and generated images are allowed. Take the level of craft from arianatmar.com, linear.app, and stripe.com. Do not copy their layout, type, or motion.

## What ships

### Landing page

- A hero that makes the offer clear in the first three seconds.
- Scroll-driven story, in order: launch, orbit, station, return.
- The station itself: cabins, views, experiences.
- One interactive centerpiece: a 3D Earth the visitor can rotate, with the station on a visible orbit.
- Three mission tiers. No checkout and no payment step.
- FAQ.
- Footer.

### Reserve a seat

Multi-step flow:

1. Mission date
2. Cabin
3. Guest details
4. Confirmation

The form has real validation and visible idle, submitting, error, and success states. A successful submit is stored through our API (Node.js + PostgreSQL) and the confirmation shows the reference the API returns.

“Reserve” is a request to hold a seat. It does not charge a card and it does not pretend a payment succeeded. Crypto payment and the NFT are a separate step, handled by the server module below. The pages for that step are not part of the crypto-domain block.

### Crypto

- A seat payment and an investment each create one NFT.
- `seat` records a paid reservation: wallet, reservation reference, mission, cabin.
- `backing` records crypto invested in Veyra Orbital: wallet and amount in wei.
- An investment NFT is a fictional record of that amount. The copy and the metadata must not promise profit, interest, a dividend, or a share of a real company.
- Amounts are integer wei. Wallet addresses are EVM addresses.
- Issuance builds the NFT metadata and the mint calldata. It does not hold a private key and it does not send a transaction.
- The chain, the contract address, and persistence in PostgreSQL arrive with the API block. Until then the module is pure: same input, same token id.

## Technical constraints

- React + TypeScript on Vite. Tailwind for styling.
- Motion: Framer Motion. 3D: Three.js via React Three Fiber and Drei.
- Routing: React Router. `/` is the landing page, `/reserve` is the flow.
- API: Node.js. PostgreSQL. Validate inputs with Zod on the server even if the client already checked them.
- Crypto issuance uses viem and Zod in `server/`. Wallet UI libraries wait until a page needs them.
- Any free host is fine (Railway, Neon, Supabase, or a static host for the frontend).
- Responsive from 375px to 1920px.
- Fast on a phone. The 3D scene is not part of the first paint on small screens.
- Honor `prefers-reduced-motion`: no autoplaying loops, no scroll-jack, and the centerpiece falls back to a still.
- Public URL and a public GitHub history. Do not squash commits.

## Engineering rules

- One feature block from PLAN.md per pull request. Branch from `main`, commit on that branch, push it, open the pull request, then merge into `main` without squashing. Do not mix the next block in “while we are here”.
- TypeScript is strict. Do not use `any`. Do not silence errors with a blanket `ts-ignore`.
- Prefer small components with props typed at the boundary. Keep section data (tiers, FAQ, mission windows) in typed modules, not scattered through JSX.
- Semantic HTML first: one `h1`, real buttons, labelled inputs, keyboard access, visible focus.
- Color contrast stays readable on the dark ground. Text is not set in images.
- Animation explains the journey. It does not run for decoration on every element.
- Images declare size or aspect ratio so the page does not jump.
- Do not commit `node_modules`, build output, or `.env`. Commit `.env.example` with empty keys.
- Do not put connection strings, API keys, or passwords in source.
- Client and server share the reservation field rules. The server is the source of truth.
- A failed request leaves the guest on the step they were on, with a message, and does not clear the form.
- Copy is English, specific, and fictional. No lorem ipsum in the finished UI.
- Do not add a dependency for a single helper we can write in a few lines.

## Target layout

```
src/
  main.tsx
  app/            router and page shells
  components/     shared UI
  sections/       landing sections
  features/       reserve flow
  lib/            api client, motion preference, shared types
server/
  src/            crypto and NFT issuance, later the HTTP API
  db/             schema
```

The folders appear when the block that needs them lands. Do not scaffold empty trees ahead of time.

## Reservation contract

`POST /api/reservations`

| Field | Rule |
| --- | --- |
| `missionId` | Required. Must be one of the published 2031 windows. |
| `cabin` | Required. One of the three tiers. |
| `fullName` | Required. Trimmed, 2–80 characters. |
| `email` | Required. Valid email. |
| `phone` | Optional. If present, 7–20 characters, digits and common separators only. |
| `partySize` | Required integer, 1–6. |
| `notes` | Optional. At most 500 characters. |

Success: `201` and `{ id, reference }`. `reference` is a short human-readable code.

Validation failure: `400` and field errors the form can show.

Anything else: `500` with a generic message. The client shows the error state and can be retried.

Table `reservations`: the fields above, plus `id`, `reference` (unique), and `created_at`. No extra personal data.

## Definition of done

A block is done when:

- it matches the description in PLAN.md and the rules in this file
- `npm run build` passes
- it has been looked at on a narrow phone width and on desktop
- animated blocks do something sensible under reduced motion
- the commit contains that block and the updated checkbox, and nothing unrelated

## Out of scope

- Card checkout, bank transfers, invoices, accounts, and login
- A promise of investment return, a token sale page, or a live mainnet deployment
- A CMS or admin UI
- Live inventory, seat maps, or real aerospace claims presented as fact
- Internationalization
- A test suite, unless a later block needs one to lock a regression

## What we send at the end

1. Live URL
2. Public GitHub repo with the real commit history
3. `AI_NOTES.md`: which tool was used for which parts, 3–5 key prompts or the project rules file, where the tool was wrong and how that was fixed, and what was written by hand
4. A 3–5 minute recording: walk the site, then one piece of code worth showing

## How it is scored

| Area | Points |
| --- | ---: |
| Visual design and typography | 25 |
| Motion and interaction | 20 |
| Code quality and architecture | 20 |
| API, validation, database | 10 |
| Responsiveness, performance, accessibility | 10 |
| AI workflow notes | 10 |
| Attention to detail | 5 |
