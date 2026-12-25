import { cn } from '@/lib/utils';

/**
 * Small print-shop ornaments. These give the site its identity and should be
 * used sparingly — as punctuation, not decoration.
 */

interface MarkProps {
  className?: string;
}

/** Registration mark: circle with crosshairs, as printed on press sheets. */
export function RegistrationMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" className={cn('shrink-0', className)} aria-hidden="true">
      <circle cx="8" cy="8" r="5" />
      <path d="M8 0v16M0 8h16" />
    </svg>
  );
}

/** A row of the four process-ink swatches: cyan, magenta, yellow, black. */
export function ColorBar({ className }: MarkProps) {
  return (
    <span className={cn('inline-flex h-2 w-14 shrink-0', className)} aria-hidden="true">
      <span className="h-full flex-1 bg-process-cyan" />
      <span className="h-full flex-1 bg-process-magenta" />
      <span className="h-full flex-1 bg-process-yellow" />
      <span className="h-full flex-1 bg-ink" />
    </span>
  );
}

/** Corner crop marks around the parent element (the parent needs `relative`). */
export function CornerMarks({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
      aria-hidden="true"
    >
      <path d="M1 5V1h4" vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M95 1h4v4" vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M1 95v4h4" vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M99 95v4h-4" vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** The brand mark: four ink swatches in a 2×2 grid. */
export function LogoMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 32 32" className={cn('shrink-0', className)} aria-hidden="true" role="presentation">
      <rect x="1" y="1" width="14" height="14" fill="#26b6e6" />
      <rect x="17" y="1" width="14" height="14" fill="#ea3a8c" />
      <rect x="1" y="17" width="14" height="14" fill="#ffd21e" />
      <rect x="17" y="17" width="14" height="14" fill="currentColor" />
    </svg>
  );
}
