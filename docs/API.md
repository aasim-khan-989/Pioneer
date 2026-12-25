# API Reference

Base URL (development): `http://localhost:4000/api`

All responses use a consistent envelope:

- Success: `{ "data": ... }` (optionally with `"meta": { ... }`)
- Failure: `{ "error": { "code": "string", "message": "string", "fields"?: { [field]: string } } }`

Authentication (admin endpoints only): HMAC-signed, httpOnly session cookie issued by `POST /api/admin/login`.

The server runs **without a database**: when `DATABASE_URL` is unset or unreachable, read-only admin endpoints
return clearly labelled sample data (`"meta": { "source": "sample" }`) and write endpoints return
`503 database_unavailable`. The public site never depends on the API to render.

## Health

### `GET /api/health`

```json
{ "data": { "status": "ok", "database": "unconfigured" } }
```

`database` is one of `up | down | unconfigured`. Always 200.

## Services

### `GET /api/services`

Active services for the public site and admin. Synced with the frontend catalog by a test.

```json
{ "data": [ { "id": "uuid", "slug": "flex-printing", "name": "Flex Printing and Banner Printing", "description": "…", "image": "services/flex-printing", "isActive": true } ] }
```

### `GET /api/services/:slug`

Single service. `404 service_not_found` when absent.

## Inquiries

### `POST /api/inquiries`

Public. Rate-limited (per IP). Body:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `name` | string | yes | 2–80 chars |
| `phone` | string | yes | 7–15 digits after stripping spaces/separators |
| `email` | string | no | valid email when present |
| `service` | string | yes | catalog slug or `general` |
| `quantity` | string | no | ≤ 40 chars |
| `description` | string | yes | 10–2000 chars |
| `contactMethod` | enum | yes | `phone` \| `whatsapp` \| `email` |
| `sourcePage` | string | no | path the inquiry was made from |
| `company` | string | never | honeypot — must stay empty |

Responses:

- `201 { "data": { "id": "uuid", "duplicate": false } }` — created
- `201 { "data": { "id": "uuid", "duplicate": true } }` — identical inquiry seen within the last 15 minutes
  (no second row is stored; the client shows "we already have your inquiry")
- `400 validation_failed` with `fields` map — invalid input
- `429 rate_limited` — too many submissions from one IP

### `GET /api/admin/inquiries?status=&from=&to=&page=`

Admin. Paginated, filterable by status (`new`, `in_progress`, `converted`, `archived`) and created date.

### `PATCH /api/admin/inquiries/:id`

Admin. Body: `{ "status": "in_progress" }`.

## Analytics (consent-gated)

Nothing is sent before the visitor accepts the consent banner. The client posts:

### `POST /api/analytics/session`

Starts a visit. Sets an anonymous, HMAC-signed session cookie (random UUID — no personal data, no fingerprinting).
Body: `{ "landingPage", "referrer", "device" }` where `device` is the coarse `mobile | tablet | desktop` class.

### `POST /api/analytics/events`

Body: `{ "type": "page_view" | "quote_open" | "inquiry_submit" | "cta_click", "page": "/services/flex-printing", "meta"?: {} }`

### `POST /api/analytics/pageview`

Shorthand for a `page_view` event + `page_views` row.

All three return `204` and are no-ops when the visitor has not consented (the client never sends them, and the
server also drops events without a session).

## Admin

### `POST /api/admin/login`

Body: `{ "email", "password" }`. Sets the session cookie on success. Rate-limited.
`401 invalid_credentials` otherwise. `503 database_unavailable` when no DB is configured.

### `POST /api/admin/logout`

Clears the session cookie. `204`.

### `GET /api/admin/me`

`{ "data": { "email": "…", "role": "owner" } }` or `401`.

### `GET /api/admin/stats?days=30`

Dashboard numbers for the overview:

```json
{
  "data": {
    "totals": { "visitors": 0, "sessions": 0, "pageViews": 0, "inquiries": 0, "pendingInquiries": 0, "convertedInquiries": 0 },
    "windows": { "today": { "sessions": 0, "pageViews": 0 }, "week": {}, "month": {} },
    "trend": [ { "date": "2026-12-20", "sessions": 0, "pageViews": 0 } ],
    "topPages": [ { "page": "/", "views": 0 } ],
    "topServices": [ { "service": "flex-printing", "count": 0 } ],
    "inquiryTrend": [ { "date": "2026-12-20", "count": 0 } ]
  },
  "meta": { "source": "database" | "sample" }
}
```

`source: "sample"` indicates deterministic development data (no database configured) — the dashboard displays a
corresponding banner.
