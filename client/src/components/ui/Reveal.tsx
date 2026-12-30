import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type RevealVariant = 'up' | 'mask' | 'wipe' | 'scale' | 'left';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in milliseconds. */
  delay?: number;
  /** Visual transition style. Defaults to subtle slide up. */
  variant?: RevealVariant;
  style?: CSSProperties;
}

const VARIANT_CLASSES: Record<RevealVariant, string> = {
  up: '',
  mask: 'reveal-mask',
  wipe: 'reveal-wipe',
  scale: 'reveal-scale',
  left: 'reveal-left',
};

/**
 * Animates content into view once it crosses the viewport threshold.
 * Content remains in the DOM for search engines and appears immediately when
 * IntersectionObserver is unavailable.
 */
export function Reveal({ children, className, delay = 0, variant = 'up', style }: RevealProps) {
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
      { rootMargin: '0px 0px 60px 0px', threshold: 0.01 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  const revealStyle: CSSProperties | undefined =
    delay || style ? { ...style, transitionDelay: delay ? `${delay}ms` : undefined } : undefined;

  return (
    <div
      ref={setElement}
      className={cn('reveal', VARIANT_CLASSES[variant], visible && 'is-visible', className)}
      style={revealStyle}
    >
      {children}
    </div>
  );
}
