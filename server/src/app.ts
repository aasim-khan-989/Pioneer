import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config, isProduction } from './platform/config.js';
import { apiNotFound, errorMiddleware } from './platform/errors.js';
import { healthRoute } from './platform/health.js';
import { serviceRoutes } from './features/services/service.routes.js';
import { inquiryRoutes } from './features/inquiries/inquiry.routes.js';
import { analyticsRoutes } from './features/analytics/analytics.routes.js';
import { authRoutes } from './features/auth/auth.routes.js';
import { adminRoutes } from './features/admin/admin.routes.js';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' } }));
  app.use(cors({ origin: config.clientOrigins, credentials: true }));
  app.use(express.json({ limit: '32kb' }));

  // Public API
  app.use('/api', healthRoute());
  app.use('/api', serviceRoutes());
  app.use('/api', inquiryRoutes());
  app.use('/api', analyticsRoutes());

  // Admin API (auth + dashboard)
  app.use('/api', authRoutes());
  app.use('/api', adminRoutes());

  app.use('/api', apiNotFound);
  app.use('/api', errorMiddleware(isProduction));

  // Optional single-origin serving of the built client. The directory must be
  // resolved to an absolute path: res.sendFile rejects relative paths.
  const staticDir = config.staticDir;
  if (staticDir && existsSync(staticDir)) {
    const staticRoot = resolve(staticDir);
    app.use(express.static(staticRoot, { index: false, maxAge: '1y' }));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(join(staticRoot, 'index.html'), (error) => {
        if (error) next(error);
      });
    });
  }

  // Non-API 404 + error fallback (reached when static serving is off).
  app.use((_req, res) => {
    res.status(404).json({ error: { code: 'not_found', message: 'Not found.' } });
  });
  app.use(errorMiddleware(isProduction));

  return app;
}
