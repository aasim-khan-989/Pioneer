import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ApiError } from '@/lib/api';
import type { DashboardData } from '@/lib/api-types';
import { LoginView } from './LoginView';
import { DashboardView, RecentInquiries } from './DashboardView';
import { InquiriesPanel } from './InquiriesPanel';
import { StorageCleanup } from './StorageCleanup';
import { adminLogout, fetchStats, fetchMe } from './adminApi';

type Phase = 'checking' | 'anonymous' | 'ready';

interface Session {
  email: string;
  role: string;
}

const RANGE_OPTIONS = [7, 30, 90] as const;

/**
 * Standalone dashboard at /admin. Talks to the same API as the public site;
 * the session lives in an httpOnly cookie. When the database is not connected
 * the server answers with clearly-labelled sample data.
 */
export default function AdminApp() {
  const [phase, setPhase] = useState<Phase>('checking');
  const [session, setSession] = useState<Session | null>(null);
  const [days, setDays] = useState<number>(30);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  /** Bumped whenever the inquiries panel mutates data; triggers a dashboard refetch. */
  const [dataVersion, setDataVersion] = useState(0);
  const notifyDataChanged = useCallback(() => setDataVersion((v) => v + 1), []);
  /** Bumped when Storage cleanup deletes inquiries; makes the inquiries list reload. */
  const [inquiriesVersion, setInquiriesVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then(({ data }) => {
        if (cancelled) return;
        setSession({ email: data.email, role: data.role });
        setPhase('ready');
      })
      .catch(() => {
        if (!cancelled) setPhase('anonymous');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadStats = useCallback(async (rangeDays: number) => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const { data } = await fetchStats(rangeDays);
      setDashboard(data);
    } catch (err) {
      setStatsError(err instanceof ApiError ? err.message : 'Could not load dashboard data.');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (phase === 'ready') void loadStats(days);
  }, [phase, days, dataVersion, loadStats]);

  const signOut = async () => {
    try {
      await adminLogout();
    } catch {
      // clearing the cookie server-side is best-effort; drop local state regardless
    }
    setSession(null);
    setDashboard(null);
    setPhase('anonymous');
  };

  if (phase === 'checking') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink text-paper">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }

  if (phase === 'anonymous' || !session) {
    return (
      <LoginView
        onSignedIn={(email, role) => {
          setSession({ email, role });
          setPhase('ready');
        }}
      />
    );
  }

  const isSample = dashboard?.source === 'sample';

  return (
    <div className="min-h-dvh bg-paper-2 text-ink">
      <header className="bg-ink text-paper">
        <div className="container-x flex h-16 flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <p className="eyebrow text-accent">Pioneer Admin</p>
            <p className="text-sm font-semibold">
              {session.email} <span className="font-normal text-mute-2">· {session.role}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="link-underline text-sm font-semibold text-paper/80">
              View website
            </a>
            <button
              type="button"
              onClick={() => void signOut()}
              className="cursor-pointer rounded-sm border border-paper/30 px-3.5 py-2 text-sm font-semibold transition-colors hover:border-paper"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container-x py-10">
        {isSample && (
          <p className="mb-8 border border-accent/50 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-ink">
            <strong className="font-bold">Sample data.</strong> The database is not connected, so this dashboard shows
            clearly-labelled development examples. Connect <code>DATABASE_URL</code> and run{' '}
            <code>npm run migrate</code> to see real figures.
          </p>
        )}

        <div className="mb-8 flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDays(option)}
              aria-pressed={days === option}
              className={`cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold ${days === option ? 'border-ink bg-ink text-paper' : 'border-ink/20 text-ink hover:border-ink'}`}
            >
              Last {option} days
            </button>
          ))}
          {statsLoading && <Loader2 className="size-4 animate-spin text-mute" />}
        </div>

        {statsError ? (
          <p role="alert" className="border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
            {statsError}
          </p>
        ) : dashboard ? (
          <div className="space-y-14">
            <DashboardView data={dashboard} />
            <InquiriesPanel onDataChanged={notifyDataChanged} reloadSignal={inquiriesVersion} />
            <RecentInquiries inquiries={dashboard.recentInquiries} />
            <StorageCleanup
              onChanged={() => {
                notifyDataChanged();
                setInquiriesVersion((v) => v + 1);
              }}
            />
          </div>
        ) : null}
      </main>
    </div>
  );
}
