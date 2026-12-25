import { HttpError } from '../../platform/errors.js';
import { databaseAvailable } from '../../platform/db.js';
import type { InquiryCreated, InquiryRecord, InquiryStatus } from '../../shared/api-types.js';
import { catalogServices } from './catalog.js';
import {
  validateInquiry,
  isHoneypotFilled,
  type ValidatedInquiry,
} from './inquiry.validation.js';
import {
  findRecentDuplicate,
  insertInquiry,
  listInquiries,
  findInquiryById,
  updateInquiryStatus,
  type InquiryRow,
} from './inquiry.repository.js';

const serviceName = (slug: string): string => catalogServices.find((s) => s.slug === slug)?.name ?? slug;

function toRecord(row: InquiryRow): InquiryRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    service: row.service === 'general' ? null : { slug: row.service, name: serviceName(row.service) },
    quantity: row.quantity,
    description: row.description,
    contactMethod: row.contact_method as InquiryRecord['contactMethod'],
    status: row.status as InquiryStatus,
    sourcePage: row.source_page,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export function parseInquiry(body: unknown): ValidatedInquiry {
  if (isHoneypotFilled(body)) {
    // Pretend success later; never store bot submissions.
    throw new HttpError(400, 'validation_failed', 'Please check the form and try again.');
  }
  const result = validateInquiry(body);
  if ('errors' in result) {
    throw new HttpError(400, 'validation_failed', 'Please check the highlighted fields.', result.errors as Record<string, string>);
  }
  return result.data;
}

export async function createInquiry(parsed: ValidatedInquiry): Promise<InquiryCreated> {
  const duplicateId = await findRecentDuplicate(parsed);
  if (duplicateId) {
    return { id: duplicateId, status: 'new', createdAt: new Date().toISOString(), duplicate: true };
  }

  if (!databaseAvailable()) {
    // The database is optional; accept the inquiry only when it can be stored.
    throw new HttpError(
      503,
      'database_unavailable',
      'The inquiry service is temporarily unavailable. Please call or email us instead.',
    );
  }

  const row = await insertInquiry(parsed);
  if (!row) {
    throw new HttpError(503, 'database_unavailable', 'The inquiry service is temporarily unavailable. Please call or email us instead.');
  }
  return { id: row.id, status: row.status as InquiryStatus, createdAt: row.created_at.toISOString(), duplicate: false };
}

export async function getInquiries(params: {
  status?: string;
  from?: string;
  to?: string;
  q?: string;
  page: number;
  limit: number;
}): Promise<{ data: InquiryRecord[]; meta: { page: number; limit: number; total: number; pages: number; source: 'database' | 'sample' } }> {
  const result = await listInquiries(params);
  if (!result) {
    return { data: [], meta: { page: params.page, limit: params.limit, total: 0, pages: 0, source: 'sample' } };
  }
  return {
    data: result.rows.map(toRecord),
    meta: {
      page: params.page,
      limit: params.limit,
      total: result.total,
      pages: Math.max(1, Math.ceil(result.total / params.limit)),
      source: 'database',
    },
  };
}

export async function getInquiry(id: string): Promise<InquiryRecord | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const row = await findInquiryById(id);
  return row ? toRecord(row) : null;
}

export async function setStatus(id: string, status: InquiryStatus): Promise<InquiryRecord | null> {
  const row = await updateInquiryStatus(id, status);
  return row ? toRecord(row) : null;
}
