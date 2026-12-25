import { HttpError } from '../../platform/errors.js';
import { databaseAvailable } from '../../platform/db.js';
import { verifyPassword } from '../../platform/password.js';
import type { AdminRole, AdminUser } from '../../shared/api-types.js';
import { findAdminByEmail, findAdminById } from './auth.repository.js';

const LOGIN_THROTTLE_MS = 500;

const lastAttempt = new Map<string, number>();

function toUser(row: { id: string; email: string; role: string; created_at: Date }): AdminUser {
  return {
    id: row.id,
    email: row.email,
    role: (['owner', 'manager', 'viewer'] as const).includes(row.role as AdminRole) ? (row.role as AdminRole) : 'viewer',
    createdAt: row.created_at.toISOString(),
  };
}

/** Deliberately uniform errors so login never reveals which part was wrong. */
export async function login(email: unknown, password: unknown): Promise<AdminUser> {
  if (!databaseAvailable()) {
    throw new HttpError(503, 'database_unavailable', 'Login is unavailable until the database is configured.');
  }
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new HttpError(400, 'validation_failed', 'Enter your email and password.');
  }

  const key = email.trim().toLowerCase();
  const now = Date.now();
  const previous = lastAttempt.get(key) ?? 0;
  if (now - previous < LOGIN_THROTTLE_MS) {
    throw new HttpError(429, 'rate_limited', 'Too many attempts. Wait a moment and try again.');
  }
  lastAttempt.set(key, now);

  const row = await findAdminByEmail(key);
  const ok = row ? await verifyPassword(password, row.password_hash) : false;
  if (!row || !ok) {
    throw new HttpError(401, 'invalid_credentials', 'Email or password is incorrect.');
  }
  lastAttempt.delete(key);
  return toUser(row);
}

export async function currentUser(id: string): Promise<AdminUser | null> {
  const row = await findAdminById(id);
  return row ? toUser(row) : null;
}
