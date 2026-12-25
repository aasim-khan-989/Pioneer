# Progress Log

## Phase 1 — Discovery & architecture ✅

- Inspected repository (empty apart from a stub README); studied reference sites.
- Design direction fixed: premium print-studio identity — warm paper / dense ink / signal yellow, Bricolage Grotesque
  + Manrope + Instrument Serif, print-shop ornament motif (registration marks, colour bars, crop marks).
- Documented in `docs/ARCHITECTURE.md`.

## Phase 2 — Foundation ✅

- Root workspace scripts (`npm run dev/build/typecheck/test`), `.gitignore`, `.env.example`.
- Client: Vite 8 + React 19 + TS + Tailwind v4 theme, fonts self-hosted via fontsource, `/api` dev proxy.
- Server: Express 5 + TS skeleton (built out in Phase 4).

## Phase 3 — Frontend ✅

**Built**

- Design system: tokens, display type scale, buttons, eyebrow, container/section rhythm, reveal-on-scroll, marquee,
  dialog, print ornaments (`components/ui/*`).
- Layout: sticky transparent→ink header, mobile menu, footer, `PageHeader` dark band, scroll restoration.
- Pages: Home (hero, intro, featured services, why, selected work, process, CTA), Services (16 services, grouped),
  16 service detail pages (data-driven, unique copy), Work gallery (filters + lightbox), About, Contact (form +
  cards), Privacy, Image Credits, 404.
- Inquiry system: global dialog (`InquiryProvider`), validated form (client mirror of server rules), honeypot,
  offline → call/email fallback, service prefill via `/contact?service=slug`.
- SEO: per-page meta/canonical/OG, JSON-LD (LocalBusiness, WebSite, Service, Breadcrumb), sitemap.xml from the
  catalog, robots.txt, semantic HTML, alt text.
- Images: 69 optimised files (34 photos × 2 widths) from Unsplash, recorded in `data/images.ts`,
  `docs/IMAGE-CREDITS.md` and the public `/image-credits` page. All labelled illustrative.

**Verification**

- `tsc --noEmit` clean; `vite build` clean (114 kB gzip JS, 12 kB gzip CSS).
- Puppeteer QA over 11 routes × 2 viewports: no horizontal overflow, no console errors, no broken images, header /
  footer / h1 present everywhere, inquiry dialog opens with form, `/contact?service=trophies` prefills correctly.

**Notes / known items**

- `services/lamination` has no suitable licensed photo yet — renders the designed placeholder (by design).
- Hero visual is a licensed wide-format press photo; to be replaced with the owner's own photo when supplied.
- Logo is a typographic treatment + original mark; owner's logo image can be dropped in later.

## Phase 4 — Backend ✅ (details below)

- Express 5 + TS REST API, feature folders (routes → service → repository), raw SQL via `pg`, no ORM.
- Migrations: `inquiries`, `services`, `page_views`, `visitor_sessions`, `interaction_events`, `admin_users`
  (UUIDs, indexes, FKs) + `npm run migrate` runner.
- Endpoints: health, services, inquiries (POST with validation, honeypot, 15-min dedupe, rate limit), analytics
  ingest (consent-gated), admin auth (scrypt + signed httpOnly cookie) and admin reporting.
- Graceful no-database mode: server boots without `DATABASE_URL`; admin endpoints return `meta.source: "sample"`.
- Tests (`node --import tsx --test`): API + validation + service-catalog sync — 40 passing.

## Phase 5 — Admin & analytics ✅ (details below)

- Admin login page + session handling (secure cookie, logout).
- Dashboard: KPI cards (visitors, sessions, page views, today/week/month), simple SVG charts (7-day trend,
  top pages), most popular services.
- Inquiries: table with status/date filters, detail view, status updates (new → in_progress → converted → archived).
- Clear banner when viewing sample data (no `DATABASE_URL`).

## Phase 6 — Final QA & docs ✅

- Root `npm run typecheck` and `npm run test` clean; both apps build.
- Full puppeteer QA pass repeated after admin work: all green.
- README rewritten (commands, env, database setup, deployment pointer); `docs/API.md`, `docs/DEPLOYMENT.md` written.

## Trilingual UI — English / हिन्दी / मराठी ✅

- `client/src/i18n/`: `LanguageProvider` (localStorage `pioneer.language`, sets `<html lang>`), dictionaries
  `en.ts` (default) / `hi.ts` / `mr.ts`, plus per-service localised name/summary with English fallback.
- Header dropdown switcher + mobile-menu language row; all major headings, hero, forms, dialog, footer,
  consent banner, 404 and privacy header translated.
- Long-form service/about/privacy bodies stay English with a visible "translation in progress" note
  (`lang.note`) until professional translation is supplied.
- QA script extended: language switch en→hi→mr, persistence across reload, reset — all pass.

## Admin dashboard frontend ✅

- `client/src/features/admin/`: `AdminApp` (session bootstrap via `/admin/me`, range filter, sample-data
  banner), `LoginView` (surfaces API errors incl. 503 no-DB), `DashboardView` (KPI cards, SVG traffic chart,
  top pages/services, recent inquiries), `InquiriesPanel` (search, status filters, pagination, expandable
  detail, optimistic status updates with rollback).
- Lazy-loaded chunk (~17 kB gzip 4.7 kB) at `/admin`, outside the public layout.
- Puppeteer QA: login form renders, no public chrome, error surfaces on bad credentials, public site unaffected.

## Awaiting owner input

- Logo image file (current logo is a typographic treatment).
- Confirmed phone format for E.164 / WhatsApp enablement (`site.whatsapp.enabled` stays `false`).
- Address / city / service area / working hours (config fields left empty; UI hides them).
- Real project photographs to replace illustrative stock.
- Professional Hindi/Marathi translation of long-form service, about and privacy copy.
- Hosted PostgreSQL credentials (`DATABASE_URL`) to switch admin from sample data to live data.
