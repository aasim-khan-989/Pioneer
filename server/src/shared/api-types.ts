/**
 * API contract for the server — mirrors client/src/lib/api-types.ts
 * (see docs/API.md). Kept separate from the client copy so each app stays
 * self-contained; a test guards that the two do not drift.
 */

export type DataSource = 'database' | 'sample';

export const INQUIRY_STATUSES = ['new', 'in_progress', 'converted', 'closed'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type ContactMethod = 'phone' | 'whatsapp' | 'email';

export const GENERAL_INQUIRY_SLUG = 'general';

export interface ServiceSummary {
  slug: string;
  name: string;
  summary: string;
  image: string;
  isActive: boolean;
}

export interface InquiryInput {
  name: string;
  phone: string;
  email?: string;
  service: string;
  quantity?: string;
  description: string;
  contactMethod: ContactMethod;
  sourcePage?: string;
}

export interface InquiryCreated {
  id: string;
  status: InquiryStatus;
  createdAt: string;
  duplicate: boolean;
}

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

export const ADMIN_ROLES = ['owner', 'manager', 'viewer'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
  createdAt: string;
}

export interface DailyPoint {
  date: string;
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
  range: { from: string; to: string };
  totals: {
    visitors: number;
    newVisitors: number;
    pageViews: number;
    inquiries: number;
    pendingInquiries: number;
    convertedInquiries: number;
  };
  visitorsToday: number;
  visitorsLast7Days: number;
  visitorsLast30Days: number;
  traffic: DailyPoint[];
  topPages: NamedCount[];
  popularServices: Array<{ slug: string; name: string; views: number; inquiries: number }>;
  statusCounts: Record<InquiryStatus, number>;
  devices: NamedCount[];
  referrers: NamedCount[];
  recentInquiries: InquiryRecord[];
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
  service: InquiryServiceRef | null;
  quantity: string | null;
  description: string;
  contactMethod: ContactMethod;
  status: InquiryStatus;
  sourcePage: string | null;
  createdAt: string;
  updatedAt: string;
}
