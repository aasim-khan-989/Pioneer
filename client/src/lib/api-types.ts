/**
 * API contract shared by the website and the admin dashboard.
 * It mirrors the responses produced by `server/` — the human-readable version
 * lives in docs/API.md. Keep the two in sync.
 */

// ── Envelope ────────────────────────────────────────────────────────────────────

/** Where the data came from. "sample" means the database is not connected. */
export type DataSource = 'database' | 'sample';

/** Metadata attached to list responses. */
export interface ListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  source: DataSource;
}

/** Error shape returned by every failing endpoint. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}

export interface ApiListResponse<T> {
  data: T[];
  meta: ListMeta;
}

// ── Services ────────────────────────────────────────────────────────────────────

export interface ServiceSummary {
  slug: string;
  name: string;
  summary: string;
  image: string;
  isActive: boolean;
}

// ── Inquiries ───────────────────────────────────────────────────────────────────

export const INQUIRY_STATUSES = ['new', 'in_progress', 'converted', 'closed'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type ContactMethod = 'phone' | 'whatsapp' | 'email';

/** Service slug a visitor can pick, or "general" when they are not sure. */
export const GENERAL_INQUIRY_SLUG = 'general';

export interface InquiryInput {
  name: string;
  phone: string;
  email?: string;
  /** A service slug, or "general". */
  service: string;
  quantity?: string;
  description: string;
  contactMethod: ContactMethod;
  /** Page the inquiry was started from, e.g. "/services/laser-cutting". */
  sourcePage?: string;
}

export interface InquiryServiceRef {
  slug: string;
  name: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  /** null for general inquiries. */
  service: InquiryServiceRef | null;
  quantity: string | null;
  description: string;
  contactMethod: ContactMethod;
  status: InquiryStatus;
  sourcePage: string | null;
  /** ISO 8601 timestamp. */
  createdAt: string;
  /** ISO 8601 timestamp. */
  updatedAt: string;
}

/** Response body for POST /api/inquiries. */
export interface InquiryCreated {
  id: string;
  status: InquiryStatus;
  createdAt: string;
  /** True when the same inquiry was already received recently. */
  duplicate: boolean;
}

// ── Analytics (public event collector) ───────────────────────────────────────────

export const ANALYTIC_EVENT_TYPES = [
  'page_view',
  'service_view',
  'quote_open',
  'inquiry_submit',
  'cta_click',
  'portfolio_filter',
] as const;
export type AnalyticsEventType = (typeof ANALYTIC_EVENT_TYPES)[number];

export type AnalyticsMetaValue = string | number | boolean | null;

export interface AnalyticsEventInput {
  type: AnalyticsEventType;
  /** Path of the page the event happened on, e.g. "/services". */
  page: string;
  /** External referrer, sent with the first event of a visit. */
  referrer?: string;
  meta?: Record<string, AnalyticsMetaValue>;
}

// ── Admin: authentication ───────────────────────────────────────────────────────

export const ADMIN_ROLES = ['owner', 'manager', 'viewer'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
  /** ISO 8601 timestamp. */
  createdAt: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// ── Admin: dashboard ─────────────────────────────────────────────────────────────

/** One day of activity. `date` is YYYY-MM-DD in the analytics time zone. */
export interface DailyPoint {
  date: string;
  /** Distinct visitor sessions active on this day. */
  visitors: number;
  pageViews: number;
  inquiries: number;
}

export interface NamedCount {
  name: string;
  count: number;
}

export interface DashboardData {
  source: DataSource;
  /** Inclusive, YYYY-MM-DD, in the analytics time zone. */
  range: {
    from: string;
    to: string;
  };
  /** Totals within the selected range. */
  totals: {
    /** Distinct visitor sessions seen in the range. */
    visitors: number;
    /** Sessions that started (first visit) in the range. */
    newVisitors: number;
    pageViews: number;
    inquiries: number;
    pendingInquiries: number;
    convertedInquiries: number;
  };
  /** Distinct visitors in the last 24 hours, 7 and 30 days. */
  visitorsToday: number;
  visitorsLast7Days: number;
  visitorsLast30Days: number;
  /** One entry per day in the range, oldest first. */
  traffic: DailyPoint[];
  topPages: NamedCount[];
  /** Keyed by service slug ("general" for general inquiries). */
  popularServices: Array<{ slug: string; name: string; views: number; inquiries: number }>;
  statusCounts: Record<InquiryStatus, number>;
  devices: NamedCount[];
  referrers: NamedCount[];
  /** The five most recent inquiries, regardless of range. */
  recentInquiries: InquiryRecord[];
}

export interface InquiryListFilters {
  status?: InquiryStatus;
  from?: string;
  to?: string;
  /** Matches name, phone, email or description. */
  q?: string;
  page?: number;
  limit?: number;
}

export interface InquiryStatusUpdate {
  status: InquiryStatus;
}
