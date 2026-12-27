import { Router } from 'express';
import { asyncHandler, HttpError } from '../../platform/errors.js';
import { requireAdmin } from '../auth/auth.middleware.js';
import {
  dashboardStats,
  deleteAnalyticsOlderThan,
  deleteInquiriesByIds,
  deleteInquiriesOlderThan,
} from './admin.repository.js';
import { sampleDashboard } from './admin.sample.js';

function resolveDays(raw: unknown): number {
  const days = Number(raw);
  if (!Number.isFinite(days)) return 30;
  return Math.min(90, Math.max(7, Math.round(days)));
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Validates a client-supplied id list so the SQL cast cannot explode. */
function parseIdList(value: unknown): string[] {
  if (!Array.isArray(value)) throw new HttpError(400, 'validation_failed', 'Expected a list of inquiry ids.');
  if (value.length === 0 || value.length > 500) {
    throw new HttpError(400, 'validation_failed', 'Select between 1 and 500 inquiries to delete.');
  }
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string' || !UUID_RE.test(item)) {
      throw new HttpError(400, 'validation_failed', 'One of the selected ids is invalid.');
    }
    ids.push(item);
  }
  return ids;
}

/** Cleanup age: 0 = everything, otherwise 1-365 days. */
function parseOlderThanDays(value: unknown): number {
  const days = Number(value);
  if (!Number.isInteger(days) || days < 0 || days > 365) {
    throw new HttpError(400, 'validation_failed', 'olderThanDays must be an integer between 0 and 365.');
  }
  return days;
}

export function adminRoutes(): Router {
  const router = Router();

  router.use('/admin', requireAdmin());

  router.get(
    '/admin/stats',
    asyncHandler(async (req, res) => {
      const days = resolveDays(req.query.days);
      const to = new Date();
      const from = new Date(to);
      from.setDate(from.getDate() - (days - 1));
      from.setHours(0, 0, 0, 0);

      const stats = await dashboardStats(from, to);
      if (stats) {
        res.json({ data: { ...stats, source: 'database', range: { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) } } });
        return;
      }
      // No database — clearly labelled sample data so the dashboard is still reviewable.
      res.json({ data: sampleDashboard() });
    }),
  );

  // Delete one inquiry.
  router.delete(
    '/admin/inquiries/:id',
    asyncHandler(async (req, res) => {
      const raw = req.params.id ?? '';
      const id = Array.isArray(raw) ? (raw[0] ?? '') : raw;
      if (!UUID_RE.test(id)) throw new HttpError(400, 'validation_failed', 'Invalid inquiry id.');
      const deleted = await deleteInquiriesByIds([id]);
      if (deleted === null) throw new HttpError(503, 'database_unavailable', 'The database is unavailable.');
      if (deleted === 0) throw new HttpError(404, 'not_found', 'Inquiry not found (it may already be deleted).');
      res.json({ data: { deleted } });
    }),
  );

  // Delete a set of selected inquiries in one call.
  router.post(
    '/admin/inquiries/bulk-delete',
    asyncHandler(async (req, res) => {
      const body = (req.body ?? {}) as { ids?: unknown };
      const ids = parseIdList(body.ids);
      const deleted = await deleteInquiriesByIds(ids);
      if (deleted === null) throw new HttpError(503, 'database_unavailable', 'The database is unavailable.');
      res.json({ data: { deleted } });
    }),
  );

  // Time-based cleanup: inquiries or analytics (0 days = delete all of it).
  router.post(
    '/admin/purge',
    asyncHandler(async (req, res) => {
      const body = (req.body ?? {}) as { target?: unknown; olderThanDays?: unknown; confirm?: unknown };
      if (body.confirm !== true) {
        throw new HttpError(400, 'validation_failed', 'Pass confirm: true — this permanently deletes data.');
      }
      const olderThanDays = parseOlderThanDays(body.olderThanDays);

      if (body.target === 'inquiries') {
        const deleted = await deleteInquiriesOlderThan(olderThanDays);
        if (deleted === null) throw new HttpError(503, 'database_unavailable', 'The database is unavailable.');
        res.json({ data: { target: 'inquiries', deleted } });
        return;
      }
      if (body.target === 'analytics') {
        const deleted = await deleteAnalyticsOlderThan(olderThanDays);
        if (deleted === null) throw new HttpError(503, 'database_unavailable', 'The database is unavailable.');
        res.json({ data: { target: 'analytics', deleted, note: 'Visitor sessions deleted; their page views and events cascade with them.' } });
        return;
      }
      throw new HttpError(400, 'validation_failed', "target must be 'inquiries' or 'analytics'.");
    }),
  );

  return router;
}
