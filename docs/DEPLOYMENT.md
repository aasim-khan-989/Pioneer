# Deployment guide

Three pieces: **static frontend**, **API service**, **PostgreSQL database**. They deploy independently.

Recommended free/low-cost combination:

| Piece | Provider | Notes |
| --- | --- | --- |
| Website | **Vercel** | Deploys `client/` as a static Vite build |
| API | **Render** (or Railway, Fly.io) | Node service from `server/` |
| Database | **Neon** | Free-tier serverless PostgreSQL |

## 1. Database (Neon)

1. Create a project at neon.tech, copy the pooled connection string
   (`postgresql://…?sslmode=require`).
2. From your machine, apply the schema once:
   ```bash
   DATABASE_URL="postgresql://…" npm run migrate
   ```
   (or put `DATABASE_URL` in `server/.env` and run `npm run migrate`.)
3. Create the owner account for `/admin`:
   ```bash
   npm run seed:admin
   ```

## 2. API (Render)

1. New → Web Service → connect the GitHub repo.
2. Settings:
   - **Root directory:** `server`
   - **Build command:** `npm install && npm run build`
   - **Start command:** `npm start`
   - **Health check path:** `/api/health`
3. Environment variables:
   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | the Neon connection string |
   | `ADMIN_SESSION_SECRET` | long random string (`node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`) |
   | `CLIENT_ORIGIN` | `https://www.pioneerent.in,https://pioneerent.in` (comma-separated, no trailing slashes; add the Vercel preview domain too if you want to test admin from previews) |
   | `NODE_ENV` | `production` |
4. Deploy, then verify `https://<api-host>/api/health` returns `{"status":"ok"}`.

Notes: the API is ESM + `tsc` output; no database at boot is fine (sample mode), but set
`DATABASE_URL` before going live so inquiries are stored. Rate limiting uses `trust proxy`, already
enabled in `app.ts`.

## 3. Website (Vercel)

1. New Project → import the repo.
2. Settings:
   - **Root directory:** `client`
   - Framework preset: **Vite** (build `npm run build`, output `dist`)
3. Environment variables:
   | Name | Value |
   | --- | --- |
   | `VITE_SITE_URL` | `https://www.pioneerent.in` (used for canonical/OG/sitemap) |
   | `VITE_API_BASE_URL` | `https://<api-host>` — e.g. `https://pioneer-api.onrender.com` (no trailing slash) |
4. Deploy. Then point your domain (`pioneerent.in`) at Vercel per their DNS instructions.

### Alternative: single origin (no Vercel)

The API can serve the built website itself — one host, no CORS, no proxy:

```bash
cd client && npm run build
cd ../server && STATIC_DIR=../client/dist npm start
```

All routes fall back to `index.html`, so the SPA router works. This suits Render/Fly/Railway
single-service deploys or a small VPS with nginx in front.

## Post-deploy checklist

- [ ] `https://<api>/api/health` → ok
- [ ] Website loads; inquiry form submits and appears in `/admin` (not sample data)
- [ ] Admin login works; sign-out works
- [ ] `https://<site>/sitemap.xml` and `/robots.txt` resolve
- [ ] Consent banner: no analytics requests before accepting (check Network tab)
- [ ] Lighthouse mobile pass (performance ≥ 90 expected)

## Updating

Push to `main` → Vercel and Render rebuild automatically. Schema changes: add a numbered file in
`server/migrations/` and run `npm run migrate` against the production `DATABASE_URL`.
