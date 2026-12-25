import { Router } from 'express';
import { asyncHandler, HttpError } from '../../platform/errors.js';
import { getServices, getService } from './service.service.js';

export function serviceRoutes(): Router {
  const router = Router();

  router.get(
    '/services',
    asyncHandler(async (_req, res) => {
      const { data, source } = await getServices();
      res.json({ data, meta: { source } });
    }),
  );

  router.get(
    '/services/:slug',
    asyncHandler(async (req, res) => {
      const raw = req.params.slug ?? '';
      const slug = Array.isArray(raw) ? (raw[0] ?? '') : raw;
      const { data, source } = (await getService(slug)) ?? { data: null, source: 'sample' as const };
      if (!data) throw new HttpError(404, 'service_not_found', 'That service does not exist.');
      res.json({ data, meta: { source } });
    }),
  );

  return router;
}
