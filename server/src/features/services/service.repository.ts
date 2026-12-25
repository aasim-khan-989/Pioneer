import { query, databaseAvailable } from '../../platform/db.js';

export interface ServiceRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  is_active: boolean;
  created_at: Date;
}

export async function listActiveServices(): Promise<ServiceRow[] | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query<ServiceRow>(
      'SELECT id, slug, name, description, image, is_active, created_at FROM services WHERE is_active = TRUE ORDER BY name',
    );
    return result.rows;
  } catch {
    return null;
  }
}

export async function findServiceBySlug(slug: string): Promise<ServiceRow | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query<ServiceRow>(
      'SELECT id, slug, name, description, image, is_active, created_at FROM services WHERE slug = $1 LIMIT 1',
      [slug],
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}
