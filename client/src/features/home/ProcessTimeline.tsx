import { useCallback, useState } from 'react';
import { useElementScrollProgress } from '@/lib/motion';
import { useLanguage } from '@/i18n';
import { cn } from '@/lib/utils';

const PROCESS_STEPS = [
  { step: '01', titleKey: 'home.process.step1', bodyKey: 'home.process.step1Body' },
  { step: '02', titleKey: 'home.process.step2', bodyKey: 'home.process.step2Body' },
  { step: '03', titleKey: 'home.process.step3', bodyKey: 'home.process.step3Body' },
  { step: '04', titleKey: 'home.process.step4', bodyKey: 'home.process.step4Body' },
] as const;

/**
 * Scroll-linked 4-step workflow rail. A live CMYK-to-accent print-head bar
 * tracks scroll progress across the steps, illuminating each stage as the
 * visitor scrolls through the section.
 */
export function ProcessTimeline() {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);

  const handleProgress = useCallback((next: number) => {
    setProgress(next);
  }, []);

  const ref = useElementScrollProgress<HTMLDivElement>(handleProgress);
  const activeStep = Math.min(
    PROCESS_STEPS.length - 1,
    Math.floor(progress * PROCESS_STEPS.length * 1.02),
  );

  return (
    <div ref={ref} className="relative mt-14">
      {/* Desktop horizontal laser rail */}
      <div className="relative mb-10 hidden h-[3px] w-full overflow-hidden rounded-full bg-ink/12 lg:block" aria-hidden="true">
        <div
          className="h-full origin-left rounded-full transition-transform duration-150 ease-out"
          style={{
            transform: `scaleX(${Math.max(0.04, progress)})`,
            backgroundImage:
              'linear-gradient(90deg, var(--color-process-cyan), var(--color-process-magenta), var(--color-accent-2), var(--color-accent))',
          }}
        />
      </div>

      {/* Moving print-head indicator dot on rail */}
      <div
        className="pointer-events-none absolute -top-1.5 hidden size-4 -translate-x-1/2 items-center justify-center rounded-full bg-ink shadow-[0_0_0_4px_rgba(255,194,31,0.35)] transition-[left] duration-150 ease-out lg:flex"
        style={{ left: `${Math.min(99, Math.max(1, progress * 100))}%` }}
        aria-hidden="true"
      >
        <span className="size-1.5 rounded-full bg-accent" />
      </div>

      <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {PROCESS_STEPS.map((item, index) => {
          const threshold = index / PROCESS_STEPS.length;
          const lit = progress >= threshold * 0.85 || index === 0;
          const current = activeStep === index;

          return (
            <li
              key={item.step}
              className={cn(
                'group relative border-t-2 pt-6 transition-all duration-500 ease-out-expo lg:border-t-0 lg:pt-2',
                lit ? 'border-accent-2 opacity-100' : 'border-ink/15 opacity-55',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={cn(
                    'tabular font-display text-4xl font-extrabold tracking-tight transition-colors duration-500',
                    current ? 'text-ink' : lit ? 'text-accent-2' : 'text-ink/30',
                  )}
                >
                  {item.step}
                </p>
                <span
                  className={cn(
                    'size-2.5 rounded-full border transition-all duration-500',
                    current
                      ? 'scale-125 border-accent bg-accent shadow-[0_0_0_4px_rgba(255,194,31,0.28)]'
                      : lit
                        ? 'border-ink bg-ink'
                        : 'border-ink/25 bg-transparent',
                  )}
                  aria-hidden="true"
                />
              </div>
              <h3 className="display-sm mt-4">{t(item.titleKey)}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-mute">{t(item.bodyKey)}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
