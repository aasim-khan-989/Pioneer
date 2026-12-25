import { query, databaseAvailable, withTransaction } from '../../platform/db.js';
import type { ValidatedInquiry } from './inquiry.validation.js';

export interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  service: string;
  quantity: string | null;
  description: string;
  contact_method: string;
  status: string;
  source_page: string | null;
  created_at: Date;
  updated_at: Date;
}

/** Same name + phone + service within this window counts as a duplicate. */
const DEDUPE_MINUTES = 15;

export async function findRecentDuplicate(inquiry: ValidatedInquiry): Promise<string | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query<{ id: string }>(
      `SELECT id FROM inquiries
       WHERE name = $1 AND phone = $2 AND service = $3
         AND created_at > now() - ($4 || ' minutes')::interval
       ORDER BY created_at DESC LIMIT 1`,
      [inquiry.name, inquiry.phone, inquiry.service, String(DEDUPE_MINUTES)],
    );
    return result.rows[0]?.id ?? null;
  } catch {
    return null;
  }
}

export async function insertInquiry(inquiry: ValidatedInquiry): Promise<InquiryRow | null> {
  return withTransaction(async (client) => {
    const result = await client.query<InquiryRow>(
      `INSERT INTO inquiries (name, phone, email, service, quantity, description, contact_method, source_page)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, phone, email, service, quantity, description, contact_method, status, source_page, created_at, updated_at`,
      [
        inquiry.name,
        inquiry.phone,
        inquiry.email,
        inquiry.service,
        inquiry.quantity,
        inquiry.description,
        inquiry.contactMethod,
        inquiry.sourcePage,
      ],
    );
    return result.rows[0] ?? null;
  });
}

export interface InquiryListParams {
  status?: string;
  from?: string;
  to?: string;
  q?: string;
  page: number;
  limit: number;
}

export interface InquiryListResult {
  rows: InquiryRow[];
  total: number;
}

export async function listInquiries(params: InquiryListParams): Promise<InquiryListResult | null> {
  if (!databaseAvailable()) return null;
  try {
    const conditions: string[] = [];
    const values: unknown[] = [];
    const add = (clause: string, value: unknown): void => {
      values.push(value);
      conditions.push(clause.replace('$?', `$${values.length}`));
    };

    if (params.status) add('status = $?', params.status);
    if (params.from) add('created_at >= ($?::date)', params.from);
    if (params.to) add('created_at < ($?::date + interval \'1 day\')', params.to);
    if (params.q) {
      values.push(`%${params.q}%`);
      const n = values.length;
      conditions.push(`(name ILIKE $${n} OR phone ILIKE $${n} OR email ILIKE $${n} OR description ILIKE $${n})`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (params.page - 1) * params.limit;

    values.push(params.limit, offset);
    const limitIdx = values.length - 1;
    const offsetIdx = values.length;

    const result = await query<InquiryRow>(
      `SELECT id, name, phone, email, service, quantity, description, contact_method, status, source_page, created_at, updated_at
       FROM inquiries ${where}
       ORDER BY created_at DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      values,
    );

    const countResult = await query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM inquiries ${where}`, values.slice(0, -2));

    return { rows: result.rows, total: Number(countResult.rows[0]?.count ?? '0') };
  } catch {
    return null;
  }
}

export async function findInquiryById(id: string): Promise<InquiryRow | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query<InquiryRow>(
      'SELECT id, name, phone, email, service, quantity, description, contact_method, status, source_page, created_at, updated_at FROM inquiries WHERE id = $1',
      [id],
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function updateInquiryStatus(id: string, status: string): Promise<InquiryRow | null> {
  if (!databaseAvailable()) return null;
  try {
    const result = await query<InquiryRow>(
      `UPDATE inquiries SET status = $2, updated_at = now() WHERE id = $1
       RETURNING id, name, phone, email, service, quantity, description, contact_method, status, source_page, created_at, updated_at`,
      [id, status],
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}
