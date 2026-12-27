import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler, HttpError } from '../../platform/errors.js';
import { requireAdmin } from '../auth/auth.middleware.js';
import { parseInquiry, createInquiry, getInquiries, getInquiry, setStatus } from './inquiry.service.js';
import { isStatus } from './inquiry.validation.js';

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  validate: { trustProxy: false },
  message: { error: { code: 'rate_limited', message: 'Too many inquiries from this connection. Please try again later or call us.' } },
});

export function inquiryRoutes(): Router {
  const router = Router();

  router.post(
    '/inquiries',
    submitLimiter,
    asyncHandler(async (req, res) => {
      const parsed = parseInquiry(req.body);
      const data = await createInquiry(parsed);
      res.status(201).json({ data });
    }),
  );

  router.get(
    '/admin/inquiries',
    requireAdmin(),
    asyncHandler(async (req, res) => {
      const page = Math.max(1, Number(req.query.page ?? '1') || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? '25') || 25));
      const status = req.query.status;
      const { data, meta } = await getInquiries({
        status: isStatus(status) ? status : undefined,
        from: typeof req.query.from === 'string' ? req.query.from : undefined,
        to: typeof req.query.to === 'string' ? req.query.to : undefined,
        q: typeof req.query.q === 'string' && req.query.q.trim() ? req.query.q.trim() : undefined,
        page,
        limit,
      });
      res.json({ data, meta });
    }),
  );

  router.get(
    '/admin/inquiries/:id',
    requireAdmin(),
    asyncHandler(async (req, res) => {
      const id = req.params.id ?? '';
      const record = await getInquiry(Array.isArray(id) ? (id[0] ?? '') : id);
      if (!record) throw new HttpError(404, 'not_found', 'Inquiry not found.');
      res.json({ data: record });
    }),
  );

  router.patch(
    '/admin/inquiries/:id',
    requireAdmin(),
    asyncHandler(async (req, res) => {
      const status = (req.body as { status?: unknown } | undefined)?.status;
      if (!isStatus(status)) throw new HttpError(400, 'validation_failed', 'Unknown inquiry status.');
      const id = req.params.id ?? '';
      const record = await setStatus(Array.isArray(id) ? (id[0] ?? '') : id, status);
      if (!record) throw new HttpError(404, 'not_found', 'Inquiry not found, or the database is unavailable.');
      res.json({ data: record });
    }),
  );

  return router;
}
