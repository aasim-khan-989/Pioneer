import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in milliseconds. */
  delay?: number;
  style?: CSSProperties;
}

/**
 * Fades content up as it scrolls into view. Content is always present in the
 * DOM (good for search engines) and becomes visible immediately if
 * IntersectionObserver is unavailable or the visitor prefers reduced motion.
 */
export function Reveal({ children, className, delay = 0, style }: RevealProps) {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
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
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  const revealStyle: CSSProperties | undefined =
    delay || style ? { ...style, transitionDelay: delay ? `${delay}ms` : undefined } : undefined;

  return (
    <div ref={setElement} className={cn('reveal', visible && 'is-visible', className)} style={revealStyle}>
      {children}
    </div>
  );
}
