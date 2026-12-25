import type { NextFunction, Request, RequestHandler, Response } from 'express';

/** Error with an HTTP status and a machine-readable code. */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/** Wraps an async route handler so rejections reach the error middleware. */
export function asyncHandler(handler: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

/** 404 for unknown API routes (JSON, not HTML). */
export function apiNotFound(req: Request, res: Response): void {
  res.status(404).json({ error: { code: 'not_found', message: `No route for ${req.method} ${req.path}` } });
}

/** Final error middleware: every failure leaves as the API error envelope. */
export function errorMiddleware(isProduction: boolean): (error: unknown, req: Request, res: Response, next: NextFunction) => void {
  return (error, _req, res, _next) => {
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: { code: error.code, message: error.message, ...(error.fields ? { fields: error.fields } : {}) } });
      return;
    }
    // Rate limiters surface their own bodies; pass them through untouched.
    if (typeof error === 'object' && error !== null && 'statusCode' in error && 'message' in error) {
      const status = Number((error as { statusCode?: number }).statusCode ?? 500);
      if (status >= 400 && status < 500) {
        res.status(status).json({ error: { code: 'rate_limited', message: String((error as { message?: string }).message ?? 'Too many requests.') } });
        return;
      }
    }
    if (!isProduction) {
      console.error(error);
    }
    res.status(500).json({ error: { code: 'internal_error', message: 'Something went wrong on our side. Please try again.' } });
  };
}
