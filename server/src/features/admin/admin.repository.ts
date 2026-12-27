import { query, databaseAvailable } from '../../platform/db.js';
import type { DailyPoint, InquiryRecord, NamedCount } from '../../shared/api-types.js';
import type { InquiryRow } from '../inquiries/inquiry.repository.js';
import { catalogServices } from '../inquiries/catalog.js';

/**
 * Dashboard aggregates, all raw SQL. `null` returns mean "no database" — the
 * routes layer substitutes sample data and labels it meta.source = "sample".
 */

const serviceName = (slug: string): string => catalogServices.find((s) => s.slug === slug)?.name ?? slug;

interface TotalsRow {
  sessions: string;
  new_visitors: string;
  page_views: string;
}

interface CountRow {
  day: string;
  visitors: string;
  page_views: string;
  inquiries: string;
}

interface NamedCountRow {
  name: string;
  count: string;
}

interface ServiceCountRow {
  slug: string;
  views: string;
  inquiries: string;
}

function n(value: string | undefined): number {
  return Number(value ?? '0');
}

export async function dashboardStats(from: Date, to: Date): Promise<Record<string, unknown> | null> {
  if (!databaseAvailable()) return null;

  try {
    const fromIso = from.toISOString();
    const toIso = to.toISOString();

    const totals = await query<TotalsRow>(
      `SELECT
         (SELECT COUNT(DISTINCT session_id)::text FROM page_views WHERE created_at >= $1 AND created_at < $2) AS sessions,
         (SELECT COUNT(*)::text FROM visitor_sessions WHERE first_visit >= $1 AND first_visit < $2) AS new_visitors,
         (SELECT COUNT(*)::text FROM page_views WHERE created_at >= $1 AND created_at < $2) AS page_views`,
      [fromIso, toIso],
    );

    const totalsRow = totals.rows[0];

    const traffic = await query<CountRow>(
      `WITH days AS (
         SELECT generate_series(date_trunc('day', $1::timestamptz), date_trunc('day', $2::timestamptz - interval '1 second'), interval '1 day') AS day
       )
       SELECT to_char(days.day, 'YYYY-MM-DD') AS day,
         (SELECT COUNT(DISTINCT pv.session_id)::text FROM page_views pv WHERE date_trunc('day', pv.created_at) = days.day) AS visitors,
         (SELECT COUNT(*)::text FROM page_views pv WHERE date_trunc('day', pv.created_at) = days.day) AS page_views,
         (SELECT COUNT(*)::text FROM inquiries iq WHERE date_trunc('day', iq.created_at) = days.day) AS inquiries
       FROM days ORDER BY days.day`,
      [fromIso, toIso],
    );

    const topPages = await query<NamedCountRow>(
      `SELECT page_url AS name, COUNT(*)::text AS count FROM page_views
       WHERE created_at >= $1 AND created_at < $2
       GROUP BY page_url ORDER BY COUNT(*) DESC LIMIT 8`,
      [fromIso, toIso],
    );

    const serviceViews = await query<ServiceCountRow>(
      `SELECT meta->>'service' AS slug, COUNT(*)::text AS views FROM interaction_events
       WHERE event_type IN ('service_view', 'quote_open') AND meta->>'service' IS NOT NULL
         AND created_at >= $1 AND created_at < $2
       GROUP BY meta->>'service'`,
      [fromIso, toIso],
    );

    const serviceInquiries = await query<ServiceCountRow>(
      `SELECT service AS slug, COUNT(*)::text AS inquiries FROM inquiries
       WHERE created_at >= $1 AND created_at < $2
       GROUP BY service`,
      [fromIso, toIso],
    );

    const statusCounts = await query<NamedCountRow>(
      `SELECT status AS name, COUNT(*)::text AS count FROM inquiries GROUP BY status`,
    );

    const devices = await query<NamedCountRow>(
      `SELECT COALESCE(device, 'unknown') AS name, COUNT(*)::text AS count FROM visitor_sessions
       WHERE last_activity >= $1 GROUP BY device ORDER BY COUNT(*) DESC`,
      [fromIso],
    );

    const referrers = await query<NamedCountRow>(
      `SELECT COALESCE(NULLIF(referrer, ''), 'direct') AS name, COUNT(*)::text AS count FROM visitor_sessions
       WHERE last_activity >= $1 GROUP BY name ORDER BY COUNT(*) DESC LIMIT 6`,
      [fromIso],
    );

    const recent = await query<InquiryRow>(
      `SELECT id, name, phone, email, service, quantity, description, contact_method, status, source_page, created_at, updated_at
       FROM inquiries ORDER BY created_at DESC LIMIT 5`,
    );

    const windows = async (days: number): Promise<number> => {
      const result = await query<{ count: string }>(
        'SELECT COUNT(DISTINCT session_id)::text AS count FROM page_views WHERE created_at >= now() - ($1 || \' days\')::interval',
        [String(days)],
      );
      return n(result.rows[0]?.count);
    };

    const visitorsToday = await query<{ count: string }>(
      "SELECT COUNT(DISTINCT session_id)::text AS count FROM page_views WHERE created_at >= date_trunc('day', now())",
    );
    const visitors7 = await windows(7);
    const visitors30 = await windows(30);

    const inquiriesByService = new Map(serviceInquiries.rows.map((r) => [r.slug, n(r.inquiries)]));
    const viewsByService = new Map(serviceViews.rows.map((r) => [r.slug, n(r.views)]));

    const statusMap: Record<string, number> = {};
    for (const row of statusCounts.rows) statusMap[row.name] = n(row.count);

    return {
      totals: {
        visitors: n(totalsRow?.sessions),
        newVisitors: n(totalsRow?.new_visitors),
        pageViews: n(totalsRow?.page_views),
        inquiries: Array.from(inquiriesByService.values()).reduce((a, b) => a + b, 0),
        pendingInquiries: statusMap['new'] ?? 0,
        convertedInquiries: statusMap['converted'] ?? 0,
      },
      visitorsToday: n(visitorsToday.rows[0]?.count),
      visitorsLast7Days: visitors7,
      visitorsLast30Days: visitors30,
      traffic: traffic.rows.map((r): DailyPoint => ({
        date: r.day,
        visitors: n(r.visitors),
        pageViews: n(r.page_views),
        inquiries: n(r.inquiries),
      })),
      topPages: topPages.rows.map((r): NamedCount => ({ name: r.name, count: n(r.count) })),
      popularServices: catalogServices
        .map((s) => ({
          slug: s.slug,
          name: s.name,
          views: viewsByService.get(s.slug) ?? 0,
          inquiries: inquiriesByService.get(s.slug) ?? 0,
        }))
        .sort((a, b) => b.views + b.inquiries * 3 - (a.views + a.inquiries * 3))
        .slice(0, 8),
      statusCounts: {
        new: statusMap['new'] ?? 0,
        in_progress: statusMap['in_progress'] ?? 0,
        converted: statusMap['converted'] ?? 0,
        closed: statusMap['closed'] ?? 0,
      },
      devices: devices.rows.map((r): NamedCount => ({ name: r.name, count: n(r.count) })),
      referrers: referrers.rows.map((r): NamedCount => ({ name: r.name, count: n(r.count) })),
      recentInquiries: recent.rows.map(mapInquiryRow),
    };
  } catch {
    return null;
  }
}

export function mapInquiryRow(row: InquiryRow): InquiryRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    service: row.service === 'general' ? null : { slug: row.service, name: serviceName(row.service) },
    quantity: row.quantity,
    description: row.description,
    contactMethod: row.contact_method as InquiryRecord['contactMethod'],
    status: row.status as InquiryRecord['status'],
    sourcePage: row.source_page,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

/**
 * Delete operations. The database has limited storage on the current plan, so
 * the admin can remove old or useless rows: individually, in bulk by id, or by
 * age. `null` returns mean "no database".
 */

export async function deleteInquiriesByIds(ids: string[]): Promise<number | null> {
  if (!databaseAvailable()) return null;
  if (ids.length === 0) return 0;
  try {
    const result = await query('DELETE FROM inquiries WHERE id = ANY($1::uuid[])', [ids]);
    return result.rowCount ?? 0;
  } catch {
    return null;
  }
}

export async function deleteInquiriesOlderThan(days: number): Promise<number | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query(
      `DELETE FROM inquiries WHERE created_at < now() - ($1 || ' days')::interval`,
      [String(days)],
    );
    return result.rowCount ?? 0;
  } catch {
    return null;
  }
}

/**
 * Deletes visitor sessions older than `days`; page_views and interaction_events
 * cascade (ON DELETE CASCADE), so one delete clears all analytics rows.
 */
export async function deleteAnalyticsOlderThan(days: number): Promise<number | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query(
      `DELETE FROM visitor_sessions WHERE last_activity < now() - ($1 || ' days')::interval`,
      [String(days)],
    );
    return result.rowCount ?? 0;
  } catch {
    return null;
  }
}
