import { Fragment, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface SplitTextProps {
  text: string;
  className?: string;
  /** Play immediately on mount (for above-the-fold hero text) instead of waiting for scroll. */
  immediate?: boolean;
  /** Initial delay in milliseconds before the first word slides up. */
  delay?: number;
  /** Delay between consecutive words in milliseconds. */
  stagger?: number;
}

/**
 * Editorial masked word-by-word kinetic reveal inspired by high-craft agency sites.
 * Whitespace sits OUTSIDE the inline-block mask so native word spacing never collapses.
 */
export function SplitText({
  text,
  className,
  immediate = false,
  delay = 0,
  stagger = 48,
}: SplitTextProps) {
  const [element, setElement] = useState<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (immediate) {
      const id = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(id);
    }

    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.05 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, immediate]);

  const words = text.split(' ').filter(Boolean);

  return (
    <span ref={setElement} className={cn('split-root inline', visible && 'is-visible', className)}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="split-mask">
            <span
              className="split-inner"
              style={{ transitionDelay: `${delay + index * stagger}ms` }}
            >
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  );
}
