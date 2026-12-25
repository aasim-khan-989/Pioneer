/**
 * Placeholder for the Phase 5 admin dashboard. The real implementation (login,
 * KPI overview, inquiry management) arrives with the backend; this keeps the
 * /admin route alive so the routing shell is complete.
 */
export default function AdminApp() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink px-6 text-paper">
      <div className="max-w-md text-center">
        <p className="eyebrow text-accent">Pioneer Admin</p>
        <h1 className="display-md mt-3 text-paper">Dashboard coming next</h1>
        <p className="mt-4 leading-relaxed text-mute-2">
          Admin login, inquiry management and the analytics dashboard are built in the backend phase. The public website
          is unaffected.
        </p>
        <a
          href="/"
          className="mt-8 inline-block rounded-sm border border-paper/30 px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:border-paper"
        >
          Back to website
        </a>
      </div>
    </div>
  );
}
