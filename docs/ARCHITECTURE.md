# Architecture

Pioneer Enterprises website — production-oriented, premium public site + inquiry API + admin dashboard.

## Repository layout

```
Pioneer/
├── client/                 React 19 + Vite + TypeScript + Tailwind CSS v4 SPA
│   ├── public/assets/      Optimised images (800/1600px variants), favicon, robots.txt
│   └── src/
│       ├── app/            App shell, routes
│       ├── components/     Shared UI: layout, ui primitives, media, inquiry, analytics
│       ├── config/         site.ts — every owner-supplied business fact lives here
│       ├── data/           services catalog, portfolio, image credits
│       ├── features/       One folder per page/area (home, services, work, about, contact, admin, pages)
│       ├── lib/            api client + types, validation, seo, analytics, utils
│       └── styles/         Tailwind v4 theme + design tokens (index.css)
├── server/                 Node + Express 5 + TypeScript REST API
│   ├── migrations/         Raw SQL migrations (applied with npm run migrate)
│   └── src/
│       ├── features/       routes → service → repository per feature (no ORM)
│       └── platform/       config, db pool, errors, sessions
├── docs/                   Architecture, API contract, progress log, image credits, deployment
├── scripts/                Dev orchestration
└── package.json            Root scripts (dev, build, typecheck, test, migrate)
```

## Design system

- **Tokens** (Tailwind v4 `@theme` in `client/src/styles/index.css`): warm paper `#f6f3ec`, dense ink `#101013`,
  signal-yellow accent `#ffc21f`. CMYK process colours are ornamental only (ColorBar, marks).
- **Type**: Bricolage Grotesque (display), Manrope (body), Instrument Serif italic for accent words (`.accent-serif`).
- **Motif**: print-shop details — registration marks, colour bars, corner crop marks, marquee of services.
- **Rules**: semantic tokens only (no ad-hoc colours), square-ish radii, hairline rules, every inner page opens on a
  dark `PageHeader` band so the transparent sticky header (always light text) stays legible.

## Frontend principles

- Feature folders; shared primitives under `components/`; path alias `@/` → `client/src/`.
- Single service catalog in `client/src/data/services.ts` drives the services page, detail pages, sitemap, inquiry
  form dropdown and portfolio categories.
- `usePageMeta` writes title/description/canonical/OG/Twitter/JSON-LD per page; `lib/schema.ts` builds LocalBusiness,
  Service, Breadcrumb and WebSite structured data.
- `vite.config.ts` emits `sitemap.xml` from the catalog + static routes at build time.
- Analytics is consent-gated (`pioneer.analytics.consent` in localStorage): nothing is sent before the visitor
  accepts. No third-party trackers, no fingerprinting; one anonymous session cookie server-side.
- Images: `components/media/Pic.tsx` renders 800/1600 srcSets with lazy loading and falls back to a print-themed
  placeholder on error (the one service without a usable photo relies on this).
- Business facts are **owner-supplied only** (`config/site.ts`). Unknown values stay empty and the UI hides them.

## Backend principles

- Express 5 + TypeScript, ESM, feature folders `server/src/features/*` (routes → service → repository), shared
  infrastructure under `server/src/platform/*`.
- PostgreSQL via raw SQL with `pg` — no ORM. SQL lives only in repository modules.
- API envelope: `{ "data": … }` on success, `{ "error": { "code", "message", "fields?" } }` on failure (see docs/API.md).
- **The database is optional at runtime**: the server boots without `DATABASE_URL`, the public site works without it,
  and admin endpoints return clearly labelled sample data (`meta.source = "sample"`).
- Security: scrypt password hashing (node:crypto), HMAC-signed httpOnly session cookie, express-rate-limit on
  authentication and inquiry POST, honeypot field + 15-minute duplicate window on inquiries, helmet.
- Migrations are plain SQL files with a small runner (`npm run migrate`).

## Data model

`inquiries`, `services`, `page_views`, `visitor_sessions`, `interaction_events`, `admin_users` — UUID keys, indexes,
foreign keys. See `server/migrations/`.

## Deployment shape

- Frontend → Vercel (or any static host); backend → Render/Railway/any Node host; PostgreSQL → Neon or similar.
- Backend optionally serves `client/dist` for single-origin deployments.
- `GET /api/health` reports database connectivity without leaking details.
