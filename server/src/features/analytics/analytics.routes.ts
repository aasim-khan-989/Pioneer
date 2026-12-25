import { Router } from 'express';
import { asyncHandler } from '../../platform/errors.js';
import {
  readAnalyticsSession,
  startAnalyticsSession,
  refreshAnalyticsSession,
} from '../../platform/session.js';
import type { AnalyticsEventType } from '../../shared/api-types.js';
import { upsertSession, touchSession, recordPageView, recordEvent } from './analytics.repository.js';

const EVENT_TYPES: readonly AnalyticsEventType[] = [
  'page_view',
  'service_view',
  'quote_open',
  'inquiry_submit',
  'cta_click',
  'portfolio_filter',
];

const DEVICES = new Set(['mobile', 'tablet', 'desktop']);

function cleanPage(value: unknown): string {
  return typeof value === 'string' && value.startsWith('/') ? value : '/';
}

function eventRouter(): Router {
  const router = Router();

  router.post(
    '/analytics/session',
    asyncHandler(async (req, res) => {
      const existing = readAnalyticsSession(req);
      const body = (req.body ?? {}) as Record<string, unknown>;
      const device = typeof body.device === 'string' && DEVICES.has(body.device) ? body.device : null;

      if (existing) {
        await upsertSession(existing, {
          landingPage: cleanPage(body.landingPage),
          referrer: typeof body.referrer === 'string' ? body.referrer : null,
          device,
        });
        refreshAnalyticsSession(res, existing);
      } else {
        const id = startAnalyticsSession(res);
        await upsertSession(id, {
          landingPage: cleanPage(body.landingPage),
          referrer: typeof body.referrer === 'string' ? body.referrer : null,
          device,
        });
      }
      res.status(204).end();
    }),
  );

  router.post(
    '/analytics/pageview',
    asyncHandler(async (req, res) => {
      const sessionId = readAnalyticsSession(req);
      if (sessionId) {
        await touchSession(sessionId);
        await recordPageView(sessionId, cleanPage(req.body?.page), typeof req.body?.referrer === 'string' ? req.body.referrer : null);
      }
      res.status(204).end();
    }),
  );

  router.post(
    '/analytics/events',
    asyncHandler(async (req, res) => {
      const sessionId = readAnalyticsSession(req);
      const type = req.body?.type;
      if (sessionId && typeof type === 'string' && (EVENT_TYPES as readonly string[]).includes(type)) {
        await touchSession(sessionId);
        await recordEvent(
          sessionId,
          type,
          cleanPage(req.body?.page),
          typeof req.body?.meta === 'object' && req.body.meta !== null ? (req.body.meta as Record<string, unknown>) : undefined,
        );
      }
      res.status(204).end();
    }),
  );

  return router;
}

export function analyticsRoutes(): Router {
  return eventRouter();
}
