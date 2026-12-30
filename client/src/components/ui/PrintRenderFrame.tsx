import { useEffect, useState, type ReactNode } from 'react';
import { CornerMarks } from './PrintMarks';
import { useTilt } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface PrintRenderFrameProps {
  children: ReactNode;
  className?: string;
  mediaClassName?: string;
  /** Tilt angle in degrees on pointer/touch move. 0 disables tilt. */
  tilt?: number;
  /** Show corner crop registration marks that sharpen on hover. */
  marks?: boolean;
  /** Show the halftone print-dot texture shimmer on hover. */
  halftone?: boolean;
  /** Stagger reveal delay in ms. */
  delay?: number;
  /** Optional cursor micro-badge label (`VIEW`, `OPEN`, etc.). */
  cursorLabel?: string;
  /** Render immediately without waiting for IntersectionObserver. */
  immediate?: boolean;
}

/**
 * Code-rendered image container inspired by high-craft print & creative studios.
 * Unveils media with a live CMYK/yellow print-head scanline wipe as it enters
 * the viewport, paired with zero-re-render 3D perspective tilt, UV specular
 * glare, halftone hover shimmer, and corner crop marks.
 */
export function PrintRenderFrame({
  children,
  className,
  mediaClassName,
  tilt = 5.5,
  marks = true,
  halftone = true,
  delay = 0,
  cursorLabel,
  immediate = false,
}: PrintRenderFrameProps) {
  const [observerEl, setObserverEl] = useState<HTMLDivElement | null>(null);
  const [rendered, setRendered] = useState(immediate);
  const { ref: tiltRef, tiltHandlers } = useTilt<HTMLDivElement>(tilt);

  useEffect(() => {
    if (immediate) {
      const id = window.requestAnimationFrame(() => setRendered(true));
      return () => window.cancelAnimationFrame(id);
    }

    if (!observerEl) return;
    if (typeof IntersectionObserver === 'undefined') {
      setRendered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRendered(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px 90px 0px', threshold: 0.01 },
    );
    observer.observe(observerEl);
    return () => observer.disconnect();
  }, [observerEl, immediate]);

  const setRefs = (node: HTMLDivElement | null) => {
    tiltRef.current = node;
    setObserverEl(node);
  };

  return (
    <div
      ref={setRefs}
      data-cursor={cursorLabel}
      className={cn(
        'print-render group',
        tilt > 0 && 'tilt-card',
        rendered && 'is-rendered',
        className,
      )}
      {...(tilt > 0 ? tiltHandlers : {})}
    >
      <div
        className={cn('print-render-media h-full w-full', mediaClassName)}
        style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      >
        {children}
      </div>

      {/* Glowing print-head scanline bar */}
      <span
        className="print-render-head"
        style={delay ? { animationDelay: `${delay}ms` } : undefined}
        aria-hidden="true"
      />

      {/* Specular UV-coat glare tracking pointer */}
      {tilt > 0 && <span className="tilt-glare" aria-hidden="true" />}

      {/* Subtle halftone print dot shimmer on hover */}
      {halftone && <span className="halftone-sheen" aria-hidden="true" />}

      {/* Registration corner marks */}
      {marks && (
        <CornerMarks className="z-3 p-1.5 text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      )}
    </div>
  );
}
