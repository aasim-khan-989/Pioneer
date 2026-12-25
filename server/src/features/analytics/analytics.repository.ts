import { query, databaseAvailable } from '../../platform/db.js';

/**
 * Consent-gated analytics storage. Every function silently degrades to a
 * no-op when the database is not configured — the public site must never
 * break because analytics cannot be written.
 */

export interface SessionMeta {
  landingPage: string;
  referrer: string | null;
  device: string | null;
}

async function safeQuery(text: string, params?: unknown[]): Promise<boolean> {
  if (!databaseAvailable()) return false;
  try {
    await query(text, params);
    return true;
  } catch {
    return false;
  }
}

export async function upsertSession(id: string, meta: SessionMeta): Promise<void> {
  await safeQuery(
    `INSERT INTO visitor_sessions (id, landing_page, referrer, device) VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO UPDATE SET last_activity = now()`,
    [id, meta.landingPage.slice(0, 300), meta.referrer?.slice(0, 300) ?? null, meta.device],
  );
}

export async function touchSession(id: string): Promise<void> {
  await safeQuery('UPDATE visitor_sessions SET last_activity = now() WHERE id = $1', [id]);
}

export async function recordPageView(sessionId: string, page: string, referrer: string | null): Promise<void> {
  await safeQuery('INSERT INTO page_views (session_id, page_url, referrer) VALUES ($1, $2, $3)', [
    sessionId,
    page.slice(0, 300),
    referrer?.slice(0, 300) ?? null,
  ]);
}

export async function recordEvent(
  sessionId: string,
  type: string,
  page: string,
  meta: Record<string, unknown> | undefined,
): Promise<void> {
  await safeQuery('INSERT INTO interaction_events (session_id, event_type, page, meta) VALUES ($1, $2, $3, $4)', [
    sessionId,
    type,
    page.slice(0, 300),
    meta && Object.keys(meta).length > 0 ? JSON.stringify(meta) : null,
  ]);
}
