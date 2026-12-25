import { Router } from 'express';
import { pingDatabase } from './db.js';

/** Liveness for hosting platforms; reports DB state without leaking details. */
export function healthRoute(): Router {
  const router = Router();

  router.get('/health', async (_req, res) => {
    const database = await pingDatabase();
    res.json({ data: { status: 'ok', database } });
  });

  return router;
}
