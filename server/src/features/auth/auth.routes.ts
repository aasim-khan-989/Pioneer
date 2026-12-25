import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../../platform/errors.js';
import { startAdminSession, endAdminSession } from '../../platform/session.js';
import { login } from './auth.service.js';
import { requireAdmin } from './auth.middleware.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  validate: { trustProxy: false },
  message: { error: { code: 'rate_limited', message: 'Too many login attempts. Please try again later.' } },
});

export function authRoutes(): Router {
  const router = Router();

  router.post(
    '/admin/login',
    loginLimiter,
    asyncHandler(async (req, res) => {
      const { email, password } = (req.body ?? {}) as { email?: unknown; password?: unknown };
      const admin = await login(email, password);
      startAdminSession(res, admin.id);
      res.json({ data: { email: admin.email, role: admin.role } });
    }),
  );

  router.post('/admin/logout', (_req, res) => {
    endAdminSession(res);
    res.status(204).end();
  });

  router.get(
    '/admin/me',
    requireAdmin(),
    asyncHandler(async (req, res) => {
      res.json({ data: { email: req.admin!.email, role: req.admin!.role } });
    }),
  );

  return router;
}
