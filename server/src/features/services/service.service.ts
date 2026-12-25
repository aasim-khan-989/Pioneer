import type { ServiceSummary } from '../../shared/api-types.js';
import { listActiveServices, findServiceBySlug, type ServiceRow } from './service.repository.js';
import { catalogServices } from '../inquiries/catalog.js';

/** Falls back to the generated client catalog when the database is not in play. */
function fromCatalog(): ServiceSummary[] {
  return catalogServices.map((s) => ({ slug: s.slug, name: s.name, summary: s.summary, image: s.image, isActive: true }));
}

function toSummary(row: ServiceRow): ServiceSummary {
  return { slug: row.slug, name: row.name, summary: row.description, image: row.image, isActive: row.is_active };
}

export async function getServices(): Promise<{ data: ServiceSummary[]; source: 'database' | 'sample' }> {
  const rows = await listActiveServices();
  if (rows && rows.length > 0) {
    return { data: rows.map(toSummary), source: 'database' };
  }
  return { data: fromCatalog(), source: rows ? 'database' : 'sample' };
}

export async function getService(slug: string): Promise<{ data: ServiceSummary; source: 'database' | 'sample' } | null> {
  const row = await findServiceBySlug(slug);
  if (row) return { data: toSummary(row), source: 'database' };
  const fallback = fromCatalog().find((s) => s.slug === slug);
  return fallback ? { data: fallback, source: 'sample' } : null;
}
