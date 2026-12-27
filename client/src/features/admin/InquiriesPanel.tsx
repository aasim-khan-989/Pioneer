import { useCallback, useEffect, useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { INQUIRY_STATUSES, type InquiryRecord, type InquiryStatus } from '@/lib/api-types';
import { deleteInquiry, deleteSelectedInquiries, listInquiries, purgeData, setInquiryStatus } from './adminApi';

const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: 'New',
  in_progress: 'In progress',
  converted: 'Converted',
  closed: 'Closed',
};

const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: 'border-accent bg-accent/15 text-ink',
  in_progress: 'border-ink/30 text-ink',
  converted: 'border-ink bg-ink text-paper',
  closed: 'border-ink/15 text-mute',
};

function StatusSelect({ value, saving, onSet }: { value: InquiryStatus; saving?: boolean; onSet: (next: InquiryStatus) => void }) {
  return (
    <label className="flex items-center gap-1.5 text-xs">
      <span className="sr-only">Status</span>
      <select
        value={value}
        disabled={saving}
        onChange={(e) => onSet(e.target.value as InquiryStatus)}
        className="cursor-pointer rounded-sm border border-ink/20 bg-paper px-2 py-1.5 text-xs font-semibold text-ink focus:border-ink focus:outline-none disabled:cursor-wait disabled:opacity-50"
      >
        {INQUIRY_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABEL[status]}
          </option>
        ))}
      </select>
      {saving && <Loader2 className="size-3.5 animate-spin text-mute" aria-label="Saving status" />}
    </label>
  );
}

/** Inquiry management: filters, list, status updates, selection + deletion, expandable detail. */
export function InquiriesPanel({ onDataChanged }: { onDataChanged?: () => void }) {
  const [status, setStatus] = useState<InquiryStatus | ''>('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<InquiryRecord[]>([]);
  const [meta, setMeta] = useState<{ total: number; pages: number; source: string } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [deleting, setDeleting] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [purgeTarget, setPurgeTarget] = useState<'inquiries' | 'analytics'>('analytics');
  const [purgeDays, setPurgeDays] = useState('90');

  const load = useCallback(
    async (current: { status: InquiryStatus | ''; q: string; page: number }, options?: { silent?: boolean }) => {
      if (!options?.silent) setLoading(true);
      setError(null);
      try {
        const { data, meta } = await listInquiries({
          status: current.status || undefined,
          q: current.q.trim() || undefined,
          page: current.page,
          limit: 20,
        });
        setRows(data);
        setMeta({ total: meta.total, pages: meta.pages, source: meta.source });
      } catch (err) {
        if (!options?.silent) setError(err instanceof ApiError ? err.message : 'Could not load inquiries.');
      } finally {
        if (!options?.silent) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void load({ status, q, page });
  }, [load, status, page, q]);

  const changeStatus = async (inquiry: InquiryRecord, next: InquiryStatus) => {
    setError(null);
    setNotice(null);
    setRows((current) =>
      current.map((r) => (r.id === inquiry.id ? { ...r, status: next, updatedAt: new Date().toISOString() } : r)),
    );
    setSavingId(inquiry.id);
    try {
      await setInquiryStatus(inquiry.id, { status: next });
      setNotice(`Saved — ${inquiry.name} is now “${STATUS_LABEL[next]}”.`);
      // Refresh quietly so the list matches the active status filter (no spinner flash).
      await load({ status, q, page }, { silent: true });
      onDataChanged?.();
    } catch (err) {
      setRows((current) => current.map((r) => (r.id === inquiry.id ? { ...r, status: inquiry.status } : r)));
      setError(err instanceof ApiError ? err.message : 'Could not update the inquiry.');
    } finally {
      setSavingId(null);
    }
  };

  const toggleSelected = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allOnPageSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  const toggleAllOnPage = () => {
    setSelected((current) => {
      const next = new Set(current);
      if (allOnPageSelected) rows.forEach((r) => next.delete(r.id));
      else rows.forEach((r) => next.add(r.id));
      return next;
    });
  };

  const removeSingle = async (inquiry: InquiryRecord) => {
    if (!window.confirm(`Permanently delete the inquiry from ${inquiry.name}? This cannot be undone.`)) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      const { data } = await deleteInquiry(inquiry.id);
      setNotice(`Deleted ${data.deleted} inquiry.`);
      setSelected((current) => {
        const next = new Set(current);
        next.delete(inquiry.id);
        return next;
      });
      await load({ status, q, page });
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete the inquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const removeSelected = async () => {
    const count = selected.size;
    if (count === 0) return;
    if (!window.confirm(`Permanently delete ${count} selected ${count === 1 ? 'inquiry' : 'inquiries'}? This cannot be undone.`)) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      const { data } = await deleteSelectedInquiries(Array.from(selected));
      setNotice(`Deleted ${data.deleted} ${data.deleted === 1 ? 'inquiry' : 'inquiries'}.`);
      setSelected(new Set());
      await load({ status, q, page });
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete the selected inquiries.');
    } finally {
      setDeleting(false);
    }
  };

  const runPurge = async () => {
    const days = Number(purgeDays);
    if (!Number.isInteger(days) || days < 0 || days > 365) {
      setError('Enter a whole number of days between 0 and 365 (0 deletes everything).');
      return;
    }
    const what = purgeTarget === 'analytics' ? 'analytics data (visits, events, sessions)' : 'inquiries';
    const scope = days === 0 ? 'ALL' : `older than ${days} days`;
    if (!window.confirm(`Permanently delete ${scope} ${what}? This cannot be undone.`)) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      const { data } = await purgeData(purgeTarget, days);
      setNotice(
        purgeTarget === 'analytics'
          ? `Deleted ${data.deleted} visitor session(s) and all their page views and events.`
          : `Deleted ${data.deleted} ${data.deleted === 1 ? 'inquiry' : 'inquiries'}.`,
      );
      setSelected(new Set());
      await load({ status, q, page });
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not run the cleanup.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="display-sm">Inquiries</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search name, phone, email…"
            aria-label="Search inquiries"
            className="w-56 rounded-sm border border-ink/20 bg-paper px-3 py-2 text-sm text-ink placeholder:text-mute focus:border-ink focus:outline-none"
          />
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setStatus('');
              }}
              aria-pressed={status === ''}
              className={`cursor-pointer rounded-sm border px-3 py-2 text-xs font-semibold ${status === '' ? 'border-ink bg-ink text-paper' : 'border-ink/20 text-ink hover:border-ink'}`}
            >
              All
            </button>
            {INQUIRY_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setPage(1);
                  setStatus(s);
                }}
                aria-pressed={status === s}
                className={`cursor-pointer rounded-sm border px-3 py-2 text-xs font-semibold ${status === s ? 'border-ink bg-ink text-paper' : 'border-ink/20 text-ink hover:border-ink'}`}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 border border-accent/40 bg-accent/10 px-3.5 py-2.5 text-sm text-accent">
          {error}
        </p>
      )}
      {notice && !error && (
        <p role="status" className="mt-4 border border-ink/20 bg-paper px-3.5 py-2.5 text-sm text-ink">
          {notice}
        </p>
      )}

      {!loading && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border border-ink/10 bg-paper px-3.5 py-2.5">
          {rows.length > 0 && (
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={allOnPageSelected}
                onChange={toggleAllOnPage}
                className="size-4 cursor-pointer"
                aria-label="Select all inquiries on this page"
              />
              Select all on page
            </label>
          )}
          <button
            type="button"
            onClick={() => void removeSelected()}
            disabled={selected.size === 0 || deleting}
            className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-accent px-3 py-1.5 text-xs font-bold text-accent transition-colors hover:bg-accent hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="size-3.5" /> Delete selected ({selected.size})
          </button>
          <div className="ml-auto flex flex-wrap items-center gap-2 text-xs text-mute">
            <span className="font-semibold">Storage cleanup:</span>
            <select
              value={purgeTarget}
              onChange={(e) => setPurgeTarget(e.target.value as 'inquiries' | 'analytics')}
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
              value={purgeDays}
              onChange={(e) => setPurgeDays(e.target.value)}
              className="w-16 rounded-sm border border-ink/20 bg-paper px-2 py-1.5 tabular text-ink focus:border-ink focus:outline-none"
              aria-label="Days"
            />
            <span>days</span>
            <button
              type="button"
              onClick={() => void runPurge()}
              disabled={deleting}
              className="cursor-pointer rounded-sm border border-ink/30 px-3 py-1.5 font-semibold text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clean up
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="mt-6 flex items-center gap-2 text-sm text-mute">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-mute-2">No inquiries match this view. You can still clean up stored data with the controls above.</p>
      ) : (
        <ul className="mt-5 divide-y divide-ink/10 border border-ink/10 bg-paper">
          {rows.map((inquiry) => {
            const open = expanded === inquiry.id;
            return (
              <li key={inquiry.id}>
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-4">
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : inquiry.id)}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                    aria-expanded={open}
                  >
                    <p className="truncate text-sm font-semibold text-ink">
                      {inquiry.name} · <span className="tabular font-normal text-mute">{inquiry.phone}</span>
                    </p>
                    <p className="mt-0.5 truncate text-sm text-mute">
                      {inquiry.service?.name ?? 'General'} — {inquiry.description}
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected.has(inquiry.id)}
                      onChange={() => toggleSelected(inquiry.id)}
                      className="size-4 cursor-pointer"
                      aria-label={`Select inquiry from ${inquiry.name}`}
                    />
                    <span className={`hidden rounded-sm border px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide sm:inline ${STATUS_STYLE[inquiry.status]}`}>
                      {STATUS_LABEL[inquiry.status]}
                    </span>
                    <StatusSelect value={inquiry.status} saving={savingId === inquiry.id} onSet={(next) => void changeStatus(inquiry, next)} />
                    <button
                      type="button"
                      onClick={() => void removeSingle(inquiry)}
                      disabled={deleting}
                      className="cursor-pointer rounded-sm border border-transparent p-1.5 text-mute transition-colors hover:border-accent/40 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Delete inquiry from ${inquiry.name}`}
                      title="Delete this inquiry"
                    >
                      <Trash2 className="size-4" />
                    </button>
                    <time className="text-xs text-mute tabular">{inquiry.createdAt.slice(0, 10)}</time>
                  </div>
                </div>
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
          })}
        </ul>
      )}

      {meta && meta.pages > 1 && (
        <div className="mt-5 flex items-center justify-between text-sm text-mute">
          <span className="tabular">
            Page {page} of {meta.pages} · {meta.total} total
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-sm border border-ink/20 px-3 py-1.5 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= meta.pages}
              onClick={() => setPage((p) => p + 1)}
              className="cursor-pointer rounded-sm border border-ink/20 px-3 py-1.5 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
