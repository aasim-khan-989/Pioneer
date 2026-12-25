import { useMemo } from 'react';
import type { DailyPoint, DashboardData } from '@/lib/api-types';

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

      <section>
        <h2 className="display-sm">Recent inquiries</h2>
        {data.recentInquiries.length === 0 ? (
          <p className="mt-4 text-sm text-mute-2">No inquiries yet.</p>
        ) : (
          <ul className="mt-5 divide-y divide-ink/10 border border-ink/10 bg-paper">
            {data.recentInquiries.map((inquiry) => (
              <li key={inquiry.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {inquiry.name} · <span className="font-normal text-mute">{inquiry.phone}</span>
                  </p>
                  <p className="mt-0.5 truncate text-sm text-mute">
                    {inquiry.service?.name ?? 'General'} — {inquiry.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs">
                  <span className="rounded-sm border border-ink/20 px-2 py-0.5 font-semibold text-ink">
                    {STATUS_LABEL[inquiry.status] ?? inquiry.status}
                  </span>
                  <time className="text-mute tabular">{inquiry.createdAt.slice(0, 10)}</time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
