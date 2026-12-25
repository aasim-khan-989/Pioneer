# Pioneer Enterprises — Total Digital & Printing Solution

Production website, inquiry API and admin dashboard for **Pioneer Enterprises** (pioneerent.in).

- `client/` — React 19 + Vite 8 + TypeScript + Tailwind CSS v4 single-page site (public site + `/admin` dashboard).
- `server/` — Node.js + Express 5 + TypeScript REST API. PostgreSQL through raw SQL with `pg` (no ORM).
- `docs/` — architecture, API contract, deployment guide, progress log, image credits.

## Quick start

```bash
npm run setup        # install client + server dependencies
npm run dev          # site http://localhost:5173 · API http://localhost:4000
```

The site works fully without the API or database (the inquiry form then explains how to call/email instead).

| Task | Command |
| --- | --- |
| Install everything | `npm run setup` |
| Run API + website locally | `npm run dev` |
| Type-check both apps | `npm run typecheck` |
| Build both apps | `npm run build` |
| Run tests (fast, <1 s) | `npm run test` |
| Apply database migrations | `npm run migrate` (needs `DATABASE_URL`) |
| Create an admin login | `npm run seed:admin` (see below) |

## Languages

The site ships in **English (default), Hindi (हिन्दी) and Marathi (मराठी)**. Visitors switch from the globe
button in the header (or the language row in the mobile menu); the choice is remembered in `localStorage` and
sets `<html lang>`. Navigation, hero, forms, footer, consent banner and page headings are fully translated;
long-form service/about/privacy copy stays English for now and shows a small "translation in progress" note.

## Database setup

The database is hosted (e.g. Neon) and connected through one environment variable. Without it, the server
still boots and admin endpoints return clearly-labelled sample data (`meta.source: "sample"`).

1. Copy `.env.example` → `server/.env` and set `DATABASE_URL`.
2. Apply the schema: `npm run migrate` (runs `server/migrations/*.sql`).
3. Create an owner login: `npm run seed:admin` — prints a prompt-driven or env-based flow, see `server/README`
   section in `docs/DEPLOYMENT.md`.
4. Open `/admin`, sign in, and the dashboard switches from sample data to live data.

## Environment variables

- `server/.env` — `DATABASE_URL`, `SESSION_SECRET`, `PORT` (see `.env.example`).
- `client/.env` (optional) — `VITE_API_BASE_URL` for production API host; empty means same-origin `/api`.

Never commit `.env` files.

## Admin dashboard (`/admin`)

- Cookie-session login (scrypt password hashes, signed httpOnly cookie, login rate-limiting).
- KPIs: visitors, page views, inquiries, pending/converted, today / 7-day / 30-day visitors.
- Daily traffic chart, most-visited pages, popular services, recent inquiries.
- Inquiry management: search, status filters, pagination, expandable detail, status updates.
- Date-range filter (7 / 30 / 90 days) and a clear banner when showing sample data.

## SEO & analytics

Per-page titles/descriptions, canonical URLs, Open Graph, `sitemap.xml`, `robots.txt`, LocalBusiness JSON-LD,
semantic HTML and clean URLs. Analytics are first-party and strictly consent-gated (nothing is sent before
the visitor accepts; no third-party trackers).

## Deployment

Frontend → Vercel, API → Render/Railway, database → Neon. Full instructions: `docs/DEPLOYMENT.md`.

## Awaiting owner input

- Logo image file (current mark is typographic + original glyph).
- Confirmed phone format for E.164 / WhatsApp enablement (WhatsApp button stays disabled).
- Studio address / city / hours / service area (config fields are empty and hidden in the UI).
- Real project photographs (the gallery uses licensed stock, labelled as illustrative).
