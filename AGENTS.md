# AGENTS.md

Working notes for AI coding agents and collaborators on this repository.

## What this is

The production website, inquiry API and admin dashboard for **Pioneer Enterprises —
Total Digital & Printing Solution** (colour printing, sign boards, laser cutting and
engraving, trophies, stickers, large-format banner printing).

- `client/` — React 19 + Vite + TypeScript + Tailwind CSS v4 single-page website (public site + `/admin`).
- `server/` — Node.js + Express 5 + TypeScript REST API. PostgreSQL with raw SQL through `pg` (no ORM).
- `docs/` — architecture, progress log, deployment guide, image credits.

## Commands

| Task | Command |
| --- | --- |
| Install everything | `npm run setup` |
| Run API + website locally | `npm run dev` (site: http://localhost:5173, API: http://localhost:4000) |
| Type-check both apps | `npm run typecheck` |
| Build both apps | `npm run build` |
| Run tests | `npm run test` |
| Apply database migrations | `npm run migrate` (needs `DATABASE_URL`) |
| Create an admin login | `npm run seed:admin` (see README) |

Individual apps can be run with `npm run <script> --prefix client` / `--prefix server`.

## Rules that must not be broken

1. **Business facts are supplied by the owner only.** They live in `client/src/config/site.ts`
   and `client/src/data/services.ts`. Never invent prices, history, a founding year, team size,
   certifications, guarantees, testimonials, a physical address, service areas or client names.
   If a detail is unknown, leave the config value empty and let the UI omit it.
2. **Phone / WhatsApp.** The phone number is shown exactly as the owner wrote it. The WhatsApp
   inquiry button stays disabled (`site.whatsapp.enabled = false`) until the owner confirms the
   number format.
3. **Images.** Until the owner supplies photographs of real work, images are licensed stock
   photos used as *illustrative examples*. Every image must be recorded in
   `docs/IMAGE-CREDITS.md`. Never hotlink Google Images or any third-party image URL, and never
   present a stock photo as the company's own work.
4. **No credentials in code.** Use `.env` (git-ignored) and document new variables in `.env.example`.
5. **The database is optional at runtime.** The server must boot without `DATABASE_URL`, the public
   site must work without a database, and admin endpoints must then return clearly labelled sample
   data (`meta.source = "sample"`).
6. **No ORM.** SQL lives in repository modules inside `server/src/features/*`.
7. **Styling.** Use the semantic design tokens defined in `client/src/styles/index.css`
   (`bg-paper`, `bg-ink`, `text-accent`, `font-display`, …). Do not introduce ad-hoc colours,
   another CSS framework or a component library.
8. **Analytics are consent-based.** No analytics request may be sent before the visitor accepts
   the consent banner. Do not add fingerprinting or third-party trackers.

## Conventions

- Frontend: feature folders under `client/src/features/*`, shared UI under `client/src/components/*`.
  Path alias `@/` → `client/src/`.
- Backend: feature folders under `server/src/features/*` (routes → service → repository),
  shared infrastructure under `server/src/platform/*`. ESM (`"type": "module"`), relative imports
  end in `.js`.
- API responses: `{ "data": … }` on success, `{ "error": { "code", "message", "fields?" } }` on failure.
  The shared contract is described in `docs/API.md`.
- Keep changes small and focused. Run `npm run typecheck` and `npm run test` before finishing.
