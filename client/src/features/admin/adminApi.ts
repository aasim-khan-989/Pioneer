import { api } from '@/lib/api';
import type {
  AdminRole,
  DashboardData,
  InquiryListFilters,
  InquiryRecord,
  InquiryStatusUpdate,
  ListMeta,
} from '@/lib/api-types';

/** POST /api/admin/login — sets the httpOnly session cookie. */
export function login(email: string, password: string) {
  return api<{ data: { email: string; role: AdminRole } }>('/admin/login', {
    method: 'POST',
    body: { email, password },
  });
}

/** POST /api/admin/logout — clears the session cookie. */
export function adminLogout() {
  return api<void>('/admin/logout', { method: 'POST' });
}

/** GET /api/admin/me — returns the signed-in admin, or 401. */
export function fetchMe() {
  return api<{ data: { email: string; role: AdminRole } }>('/admin/me');
}

/** GET /api/admin/stats?days=N */
export function fetchStats(days: number) {
  return api<{ data: DashboardData }>(`/admin/stats?days=${days}`);
}

export interface InquiryQuery extends InquiryListFilters {}

/** GET /api/admin/inquiries */
export function listInquiries(query: InquiryQuery) {
  const params = new URLSearchParams();
  if (query.status) params.set('status', query.status);
  if (query.from) params.set('from', query.from);
  if (query.to) params.set('to', query.to);
  if (query.q) params.set('q', query.q);
  params.set('page', String(query.page ?? 1));
  params.set('limit', String(query.limit ?? 25));
  return api<{ data: InquiryRecord[]; meta: ListMeta }>(`/admin/inquiries?${params.toString()}`);
}

/** PATCH /api/admin/inquiries/:id */
export function setInquiryStatus(id: string, body: InquiryStatusUpdate) {
  return api<{ data: InquiryRecord }>(`/admin/inquiries/${id}`, { method: 'PATCH', body });
}

/** DELETE /api/admin/inquiries/:id — removes one inquiry permanently. */
export function deleteInquiry(id: string) {
  return api<{ data: { deleted: number } }>(`/admin/inquiries/${id}`, { method: 'DELETE' });
}

/** POST /api/admin/inquiries/bulk-delete — removes the selected inquiries. */
export function deleteSelectedInquiries(ids: string[]) {
  return api<{ data: { deleted: number } }>('/admin/inquiries/bulk-delete', {
    method: 'POST',
    body: { ids },
  });
}

export type PurgeTarget = 'inquiries' | 'analytics';

/** POST /api/admin/purge — deletes rows older than N days (0 = everything). */
export function purgeData(target: PurgeTarget, olderThanDays: number) {
  return api<{ data: { target: PurgeTarget; deleted: number; note?: string } }>('/admin/purge', {
    method: 'POST',
    body: { target, olderThanDays, confirm: true },
  });
}
