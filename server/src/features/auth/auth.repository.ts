import { query, databaseAvailable } from '../../platform/db.js';

export interface AdminUserRow {
  id: string;
  email: string;
  password_hash: string;
  role: string;
  created_at: Date;
}

export async function findAdminByEmail(email: string): Promise<AdminUserRow | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query<AdminUserRow>(
      'SELECT id, email, password_hash, role, created_at FROM admin_users WHERE lower(email) = lower($1) LIMIT 1',
      [email],
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function findAdminById(id: string): Promise<AdminUserRow | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query<AdminUserRow>(
      'SELECT id, email, password_hash, role, created_at FROM admin_users WHERE id = $1 LIMIT 1',
      [id],
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}
