import { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { purgeData } from './adminApi';

/**
 * Storage cleanup, rendered at the very end of the admin page: permanently
 * deletes old analytics or inquiry data to keep the hosted database small.
 */
export function StorageCleanup({ onChanged }: { onChanged?: () => void }) {
  const [target, setTarget] = useState<'inquiries' | 'analytics'>('analytics');
  const [days, setDays] = useState('90');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const run = async () => {
    const parsed = Number(days);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 365) {
      setError('Enter a whole number of days between 0 and 365 (0 deletes everything).');
      return;
    }
    const what = target === 'analytics' ? 'analytics data (visits, events, sessions)' : 'inquiries';
    const scope = parsed === 0 ? 'ALL' : `older than ${parsed} days`;
    if (!window.confirm(`Permanently delete ${scope} ${what}? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const { data } = await purgeData(target, parsed);
      setNotice(
        target === 'analytics'
          ? `Deleted ${data.deleted} visitor session(s) and all their page views and events.`
          : `Deleted ${data.deleted} ${data.deleted === 1 ? 'inquiry' : 'inquiries'}.`,
      );
      onChanged?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not run the cleanup.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="border border-ink/10 bg-paper p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-2 text-mute">
            <Trash2 className="size-3.5" /> Storage cleanup
          </p>
          <p className="mt-1 text-xs leading-relaxed text-mute-2">
            Permanently delete stored data to keep the database small. <strong className="font-semibold">0 days deletes everything</strong> of the
            selected kind. Recent inquiries above update automatically after a cleanup.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value as 'inquiries' | 'analytics')}
            className="cursor-pointer rounded-sm border border-ink/20 bg-paper px-2 py-1.5 font-semibold text-ink focus:border-ink focus:outline-none"
            aria-label="What to clean up"
          >
            <option value="analytics">Analytics data</option>
            <option value="inquiries">Inquiries</option>
          </select>
          <span>older than</span>
          <input
            type="number"
            min={0}
            max={365}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-16 rounded-sm border border-ink/20 bg-paper px-2 py-1.5 tabular text-ink focus:border-ink focus:outline-none"
            aria-label="Days"
          />
          <span>days</span>
          <button
            type="button"
            onClick={() => void run()}
            disabled={busy}
            className="cursor-pointer rounded-sm border border-ink/30 px-3 py-1.5 font-semibold text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clean up
          </button>
        </div>
      </div>

      {busy && (
        <p className="mt-3 flex items-center gap-2 text-sm text-mute">
          <Loader2 className="size-4 animate-spin" /> Deleting…
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 border border-accent/40 bg-accent/10 px-3.5 py-2.5 text-sm text-accent">
          {error}
        </p>
      )}
      {notice && !error && (
        <p role="status" className="mt-3 border border-ink/20 bg-paper-2 px-3.5 py-2.5 text-sm text-ink">
          {notice}
        </p>
      )}
    </section>
  );
}
