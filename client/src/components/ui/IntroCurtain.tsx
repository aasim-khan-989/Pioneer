import { useEffect, useRef, useState } from 'react';
import { LogoMark, RegistrationMark } from './PrintMarks';
import { prefersReducedMotion } from '@/lib/webgl';
import { cn } from '@/lib/utils';

const SESSION_KEY = 'pioneer.introShown';

/**
 * Signature opening calibration curtain — plays once per browser session (~1.1s)
 * and lifts away with an expo clip-path wipe, revealing the live 3D hero scene.
 * Click or press any key to dismiss immediately. Skipped for reduced motion.
 */
export function IntroCurtain() {
  const [phase, setPhase] = useState<'active' | 'leaving' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (prefersReducedMotion()) return 'done';
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') return 'done';
    } catch {
      // sessionStorage unavailable
    }
    return 'active';
  });
  const [progress, setProgress] = useState(0);
  const doneTimerRef = useRef<number | null>(null);

  const triggerLeave = () => {
    setProgress(100);
    setPhase((prev) => (prev === 'active' ? 'leaving' : prev));
    if (doneTimerRef.current === null) {
      doneTimerRef.current = window.setTimeout(() => setPhase('done'), 900);
    }
  };

  useEffect(() => {
    if (phase !== 'active') return;

    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const start = performance.now();
    const duration = 1050;
    let rafId = 0;
    let leaveTimer = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        leaveTimer = window.setTimeout(triggerLeave, 120);
      }
    };

    rafId = requestAnimationFrame(tick);

    const onKey = () => triggerLeave();
    window.addEventListener('keydown', onKey, { once: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(leaveTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [phase]);

  useEffect(() => {
    return () => {
      if (doneTimerRef.current !== null) {
        window.clearTimeout(doneTimerRef.current);
      }
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={cn('intro-curtain grid place-items-center', phase === 'leaving' && 'is-leaving')}
      role="presentation"
      onClick={triggerLeave}
    >
      <div className="bg-print-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="stripes pointer-events-none absolute inset-x-0 top-0 h-1" aria-hidden="true" />

      {/* Center registration emblem + live calibration bar */}
      <div className="relative flex w-full max-w-md flex-col items-center px-8 text-center">
        <div className="relative grid size-24 place-items-center">
          <RegistrationMark className="size-24 text-accent/45" />
          <div className="absolute inset-0 grid place-items-center">
            <LogoMark className="size-9 text-paper" />
          </div>
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 size-24 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="1.5"
              strokeDasharray={289}
              strokeDashoffset={289 - (289 * progress) / 100}
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="mt-7 font-display text-2xl font-extrabold tracking-[-0.02em] text-paper">
          PIONEER
        </p>
        <p className="mt-1.5 text-[0.6875rem] font-bold tracking-[0.28em] text-mute-2 uppercase">
          Calibrating Studio
        </p>

        {/* CMYK press-bar loader */}
        <div className="mt-8 w-full">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-paper/15">
            <div
              className="h-full origin-left bg-accent transition-transform duration-100 ease-out"
              style={{
                transform: `scaleX(${progress / 100})`,
                backgroundImage:
                  'linear-gradient(90deg, var(--color-process-cyan), var(--color-process-magenta), var(--color-accent))',
              }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[0.6875rem] font-bold tracking-[0.16em] text-mute-2 uppercase">
            <span className="flex items-center gap-1.5">
              <span className="inline-block size-1.5 rounded-full bg-process-cyan" />
              <span className="inline-block size-1.5 rounded-full bg-process-magenta" />
              <span className="inline-block size-1.5 rounded-full bg-accent" />
              <span>CMYK · 3D</span>
            </span>
            <span className="tabular text-accent">{String(progress).padStart(2, '0')}%</span>
          </div>
        </div>
      </div>

      <p className="absolute bottom-8 text-[0.625rem] font-semibold tracking-[0.2em] text-paper/35 uppercase">
        Click to skip
      </p>
    </div>
  );
}
