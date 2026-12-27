import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { DailyPoint, DashboardData, InquiryRecord } from '@/lib/api-types';

/** Height of the traffic chart in pixels. */
const CHART_H = 120;

function Kpi({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="border border-ink/10 bg-paper p-5">
      <p className="eyebrow text-mute">{label}</p>
      <p className="display-md mt-2 tabular">{value}</p>
      {hint && <p className="mt-1 text-xs text-mute-2">{hint}</p>}
    </div>
  );
}

/** Simple inline SVG area+line chart of daily visitors and inquiries. */
function TrafficChart({ points }: { points: DailyPoint[] }) {
  const { visitorsPath, inquiriesPath, areaPath, max } = useMemo(() => {
    if (points.length === 0) return { visitorsPath: '', inquiriesPath: '', areaPath: '', max: 0 };
    const max = Math.max(1, ...points.map((p) => Math.max(p.visitors, p.pageViews)));
    const step = points.length > 1 ? 100 / (points.length - 1) : 0;
    const y = (v: number) => CHART_H - (v / max) * (CHART_H - 8) - 4;
    const line = (get: (p: DailyPoint) => number) =>
      points.map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(2)},${y(get(p)).toFixed(2)}`).join(' ');
    const visitorsPath = line((p) => p.visitors);
    const inquiriesPath = line((p) => p.inquiries);
    const areaPath = `${visitorsPath} L100,${CHART_H} L0,${CHART_H} Z`;
    return { visitorsPath, inquiriesPath, areaPath, max };
  }, [points]);

  if (points.length === 0) return null;

  return (
    <figure>
      <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-mute">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 bg-ink" /> Visitors
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 bg-accent" /> Inquiries
        </span>
        <span className="ml-auto tabular">peak {max}</span>
      </figcaption>
      <svg
        viewBox={`0 0 100 ${CHART_H}`}
        preserveAspectRatio="none"
        className="mt-3 h-32 w-full"
        role="img"
        aria-label="Daily visitors and inquiries over the selected range"
      >
        <path d={areaPath} fill="rgba(16,16,19,0.06)" />
        <path d={visitorsPath} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <path
          d={inquiriesPath}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </figure>
  );
}

function TopList({ title, rows }: { title: string; rows: Array<{ name: string; count: number }> }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="border border-ink/10 bg-paper p-5">
      <p className="eyebrow text-mute">{title}</p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-mute-2">No data yet.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {rows.slice(0, 6).map((row) => (
            <li key={row.name}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-medium text-ink">{row.name}</span>
                <span className="tabular shrink-0 text-mute">{row.count}</span>
              </div>
              <div className="mt-1 h-1 w-full bg-ink/10">
                <div className="h-full bg-ink/60" style={{ width: `${(row.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const STATUS_LABEL: Record<string, string> = {
  new: 'New',
  in_progress: 'In progress',
  converted: 'Converted',
  closed: 'Closed',
};

const STATUS_STYLE: Record<string, string> = {
  new: 'border-accent bg-accent/15 text-ink',
  in_progress: 'border-ink/30 text-ink',
  converted: 'border-ink bg-ink text-paper',
  closed: 'border-ink/15 text-mute',
};

/** One collapsible recent-inquiry row; closed by default, expands to full detail. */
function RecentInquiryRow({ inquiry }: { inquiry: InquiryRecord }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer flex-wrap items-baseline justify-between gap-x-6 gap-y-1 p-4 text-left transition-colors hover:bg-paper-2"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">
            {inquiry.name} · <span className="font-normal text-mute">{inquiry.phone}</span>
          </span>
          <span className="mt-0.5 block truncate text-sm text-mute">
            {inquiry.service?.name ?? 'General'} — {inquiry.description}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3 text-xs">
          <span className={`rounded-sm border px-2 py-0.5 font-semibold ${STATUS_STYLE[inquiry.status] ?? 'border-ink/20 text-ink'}`}>
            {STATUS_LABEL[inquiry.status] ?? inquiry.status}
          </span>
          <time className="text-mute tabular">{inquiry.createdAt.slice(0, 10)}</time>
          <ChevronDown className={`size-4 text-mute transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <dl className="grid gap-x-8 gap-y-3 border-t border-ink/10 bg-paper-2 px-4 py-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="eyebrow text-mute">Phone</dt>
            <dd className="mt-1 tabular">{inquiry.phone}</dd>
          </div>
          <div>
            <dt className="eyebrow text-mute">Email</dt>
            <dd className="mt-1">{inquiry.email ?? '—'}</dd>
          </div>
          <div>
            <dt className="eyebrow text-mute">Service</dt>
            <dd className="mt-1">{inquiry.service?.name ?? 'General'}</dd>
          </div>
          <div>
            <dt className="eyebrow text-mute">Quantity</dt>
            <dd className="mt-1">{inquiry.quantity ?? '—'}</dd>
          </div>
          <div>
            <dt className="eyebrow text-mute">Preferred contact</dt>
            <dd className="mt-1 capitalize">{inquiry.contactMethod}</dd>
          </div>
          <div>
            <dt className="eyebrow text-mute">Source page</dt>
            <dd className="mt-1 truncate">{inquiry.sourcePage ?? '—'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="eyebrow text-mute">Project description</dt>
            <dd className="mt-1 leading-relaxed">{inquiry.description}</dd>
          </div>
        </dl>
      )}
    </li>
  );
}

/** Overview: KPI cards, traffic chart, top pages/services, recent inquiries. */
export function DashboardView({ data }: { data: DashboardData }) {
  const totals = data.totals;
  const daysLabel = `${data.range.from} → ${data.range.to}`;

  return (
    <div className="space-y-10">
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="display-sm">Overview</h2>
          <p className="text-xs text-mute tabular">{daysLabel}</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Kpi label="Visitors" value={totals.visitors} hint={`${data.visitorsToday} today · ${data.visitorsLast7Days} last 7 days`} />
          <Kpi label="Page views" value={totals.pageViews} hint={`${totals.newVisitors} new visitors`} />
          <Kpi label="Inquiries" value={totals.inquiries} hint={`${totals.pendingInquiries} pending · ${totals.convertedInquiries} converted`} />
          <Kpi label="Visitors (30 days)" value={data.visitorsLast30Days} hint="rolling window" />
        </div>
      </section>

      <section className="border border-ink/10 bg-paper p-5">
        <TrafficChart points={data.traffic} />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <TopList title="Most visited pages" rows={data.topPages} />
        <TopList
          title="Popular services"
          rows={data.popularServices.map((s) => ({ name: `${s.name} (${s.inquiries} inq.)`, count: s.views }))}
        />
      </section>

      <RecentInquiries inquiries={data.recentInquiries} />
    </div>
  );
}

/** Collapsible "Recent inquiries" section: header toggles the whole list, rows expand individually. */
function RecentInquiries({ inquiries }: { inquiries: InquiryRecord[] }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
      >
        <h2 className="display-sm">
          Recent inquiries <span className="text-mute">({inquiries.length})</span>
        </h2>
        <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-mute">
          {open ? 'Hide' : 'Show'}
          <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <div className="mt-5">
          {inquiries.length === 0 ? (
            <p className="text-sm text-mute-2">No inquiries yet.</p>
          ) : (
            <ul className="divide-y divide-ink/10 border border-ink/10 bg-paper">
              {inquiries.map((inquiry) => (
                <RecentInquiryRow key={inquiry.id} inquiry={inquiry} />
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
