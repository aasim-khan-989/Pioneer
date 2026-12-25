import type { DashboardData, InquiryRecord, InquiryStatus } from '../../shared/api-types.js';

/**
 * Deterministic sample dashboard for development with no database configured.
 * Always presented to the admin behind a visible "sample data" banner — never
 * mixed silently with real numbers.
 */

const DAYS = 30;

function isoDaysAgo(days: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d;
}

/** Simple sine-based pseudo-traffic so charts look alive but stay stable. */
function dayValue(index: number, base: number, spread: number): number {
  const wave = Math.sin(index / 3.1) * 0.5 + Math.sin(index / 7.7) * 0.5;
  return Math.max(0, Math.round(base + wave * spread));
}

export function sampleDashboard(): DashboardData {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const traffic = Array.from({ length: DAYS }, (_, i): { date: string; visitors: number; pageViews: number; inquiries: number } => {
    const d = isoDaysAgo(DAYS - 1 - i);
    return {
      date: d.toISOString().slice(0, 10),
      visitors: dayValue(i, 9, 6),
      pageViews: dayValue(i, 24, 14),
      inquiries: i % 6 === 3 ? 1 : i % 11 === 7 ? 2 : 0,
    };
  });

  const totalPageViews = traffic.reduce((sum, d) => sum + d.pageViews, 0);
  const totalVisitors = traffic.reduce((sum, d) => sum + d.visitors, 0);
  const totalInquiries = traffic.reduce((sum, d) => sum + d.inquiries, 0);

  const statusCounts: Record<InquiryStatus, number> = {
    new: 4,
    in_progress: 2,
    converted: 3,
    closed: 1,
  };

  const sampleRows: Array<{ name: string; slug: string; description: string; status: InquiryStatus }> = [
    { name: 'Priya Sharma', slug: 'flex-printing', description: 'Flex banner for a store opening, 8 x 4 ft, needed within a week.', status: 'new' },
    { name: 'Rahul Mehta', slug: 'acrylic-sign-boards', description: 'Acrylic lobby sign with standoffs for a new clinic reception.', status: 'new' },
    { name: 'A. Deshpande', slug: 'laser-engraving', description: 'Engraving 25 wooden mementos for a college event with a logo.', status: 'in_progress' },
    { name: 'S. Kulkarni', slug: 'trophies', description: 'Annual day trophies, around 40 pieces, mix of sizes.', status: 'converted' },
    { name: 'Neha Joshi', slug: 'stickers', description: 'Vinyl stickers for product packaging, die-cut, 500 pcs.', status: 'new' },
  ];

  const sampleInquiries: InquiryRecord[] = sampleRows.map((sample, i) => ({
    id: `00000000-0000-4000-8000-00000000000${i + 1}`,
    name: sample.name,
    phone: '0000 000 000',
    email: null,
    service: { slug: sample.slug, name: sample.slug },
    quantity: null,
    description: sample.description,
    contactMethod: 'phone' as const,
    status: sample.status,
    sourcePage: `/services/${sample.slug}`,
    createdAt: traffic[traffic.length - 1 - i]?.date ?? new Date().toISOString().slice(0, 10),
    updatedAt: traffic[traffic.length - 1 - i]?.date ?? new Date().toISOString().slice(0, 10),
  }));

  return {
    source: 'sample',
    range: { from: isoDaysAgo(DAYS - 1).toISOString().slice(0, 10), to: today.toISOString().slice(0, 10) },
    totals: {
      visitors: totalVisitors,
      newVisitors: Math.round(totalVisitors * 0.42),
      pageViews: totalPageViews,
      inquiries: totalInquiries,
      pendingInquiries: statusCounts.new,
      convertedInquiries: statusCounts.converted,
    },
    visitorsToday: dayValue(DAYS - 1, 9, 6),
    visitorsLast7Days: traffic.slice(-7).reduce((s, d) => s + d.visitors, 0),
    visitorsLast30Days: totalVisitors,
    traffic,
    topPages: [
      { name: '/', count: Math.round(totalPageViews * 0.31) },
      { name: '/services', count: Math.round(totalPageViews * 0.18) },
      { name: '/services/flex-printing', count: Math.round(totalPageViews * 0.11) },
      { name: '/services/acrylic-sign-boards', count: Math.round(totalPageViews * 0.08) },
      { name: '/services/laser-cutting', count: Math.round(totalPageViews * 0.07) },
      { name: '/contact', count: Math.round(totalPageViews * 0.06) },
      { name: '/work', count: Math.round(totalPageViews * 0.05) },
      { name: '/about', count: Math.round(totalPageViews * 0.04) },
    ],
    popularServices: [
      { slug: 'flex-printing', name: 'Flex Printing and Banner Printing', views: 34, inquiries: 5 },
      { slug: 'acrylic-sign-boards', name: 'Acrylic Sign Boards', views: 28, inquiries: 3 },
      { slug: 'laser-cutting', name: 'Laser Cutting', views: 22, inquiries: 2 },
      { slug: 'trophies', name: 'Trophies', views: 19, inquiries: 3 },
      { slug: 'stickers', name: 'Stickers', views: 15, inquiries: 2 },
      { slug: 'laser-engraving', name: 'Laser Engraving', views: 12, inquiries: 1 },
    ],
    statusCounts,
    devices: [
      { name: 'mobile', count: Math.round(totalVisitors * 0.68) },
      { name: 'desktop', count: Math.round(totalVisitors * 0.27) },
      { name: 'tablet', count: Math.round(totalVisitors * 0.05) },
    ],
    referrers: [
      { name: 'direct', count: Math.round(totalVisitors * 0.52) },
      { name: 'google', count: Math.round(totalVisitors * 0.38) },
      { name: 'instagram', count: Math.round(totalVisitors * 0.07) },
      { name: 'whatsapp', count: Math.round(totalVisitors * 0.03) },
    ],
    recentInquiries: sampleInquiries,
  };
}
