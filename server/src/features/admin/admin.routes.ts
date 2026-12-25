import { Router } from 'express';
import { asyncHandler } from '../../platform/errors.js';
import { requireAdmin } from '../auth/auth.middleware.js';
import { dashboardStats } from './admin.repository.js';
import { sampleDashboard } from './admin.sample.js';

function resolveDays(raw: unknown): number {
  const days = Number(raw);
  if (!Number.isFinite(days)) return 30;
  return Math.min(90, Math.max(7, Math.round(days)));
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

  return router;
}
