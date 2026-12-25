import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { HttpError } from '../../platform/errors.js';
import { readAdminSession } from '../../platform/session.js';
import { currentUser } from './auth.service.js';
import type { AdminUser } from '../../shared/api-types.js';

declare module 'express-serve-static-core' {
  interface Request {
    admin?: AdminUser;
  }
}

/** Requires a valid admin session cookie backed by a real admin_users row. */
export function requireAdmin(): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const id = readAdminSession(req);
    if (!id) {
      next(new HttpError(401, 'unauthorized', 'Sign in to continue.'));
      return;
    }
    currentUser(id)
      .then((admin) => {
        if (!admin) {
          next(new HttpError(401, 'unauthorized', 'Your session has expired. Sign in again.'));
          return;
        }
        req.admin = admin;
        next();
      })
      .catch(next);
  };
}
