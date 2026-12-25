import { useState } from 'react';
import { cn } from '@/lib/utils';

const BASE = '/assets/images';

export interface PicProps {
  /** Image id, e.g. "services/laser-cutting" — maps to <id>-800.jpg / -1600.jpg. */
  id: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
  /** Short label shown on the fallback panel if the photo is missing. */
  label?: string;
}

/**
 * Responsive photograph with graceful degradation: if the file is missing the
 * component renders a print-themed placeholder panel instead of a broken image,
 * so the layout never collapses while real work photographs are awaited.
 */
export function Pic({ id, alt, className, loading = 'lazy', fetchPriority, sizes, label }: PicProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={cn('relative grid place-items-center overflow-hidden bg-ink-2 text-paper', className)}
        role="img"
        aria-label={alt}
      >
        <div className="stripes absolute inset-x-0 top-0 h-1.5" aria-hidden="true" />
        <div className="px-6 py-12 text-center">
          <p className="eyebrow text-accent">{label ?? 'Pioneer Enterprises'}</p>
          <p className="mt-3 max-w-xs font-display text-sm font-semibold tracking-tight text-mute-2">{alt}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={`${BASE}/${id}-1600.jpg`}
      srcSet={`${BASE}/${id}-800.jpg 800w, ${BASE}/${id}-1600.jpg 1600w`}
      sizes={sizes ?? '100vw'}
      alt={alt}
      loading={loading}
      decoding="async"
      {...(fetchPriority ? { fetchPriority } : {})}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
