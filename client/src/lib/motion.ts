import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { clamp, lerp, prefersReducedMotion } from './webgl';

/**
 * Updates global CSS custom properties for scroll progress (`--scroll-p`) and
 * gentle scroll-velocity marquee skew (`--marquee-skew`) outside React state
 * so scroll stays locked at 60fps with zero re-renders.
 */
export function useScrollProgress(): void {
  useEffect(() => {
    const root = document.documentElement;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let currentSkew = 0;
    let targetSkew = 0;
    let lastTime = performance.now();
    const reduced = prefersReducedMotion();

    const update = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollY = window.scrollY;
      const progress = clamp(scrollY / maxScroll, 0, 1);
      root.style.setProperty('--scroll-p', progress.toFixed(4));

      if (!reduced) {
        const velocity = dt > 0 ? (scrollY - lastScrollY) / (dt * 1000) : 0;
        lastScrollY = scrollY;
        targetSkew = clamp(velocity * -2.2, -5.5, 5.5);
        currentSkew = lerp(currentSkew, targetSkew, 0.14);
        if (Math.abs(currentSkew) < 0.02) currentSkew = 0;
        root.style.setProperty('--marquee-skew', `${currentSkew.toFixed(2)}deg`);

        if (currentSkew !== 0 || Math.abs(targetSkew) > 0.02) {
          targetSkew *= 0.86;
          rafId = requestAnimationFrame(update);
        } else {
          rafId = 0;
        }
      } else {
        root.style.setProperty('--marquee-skew', '0deg');
        rafId = 0;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(update);
      }
    };

    // Initial write
    update(performance.now());
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}

/**
 * Tactile 3D perspective tilt + specular UV glare driven purely by CSS custom
 * properties (`--rx`, `--ry`, `--gx`, `--gy`, `--tilt-active`) for zero React
 * re-renders while moving the pointer or dragging a finger over a card.
 */
export function useTilt<T extends HTMLElement = HTMLDivElement>(maxDeg = 7) {
  const ref = useRef<T | null>(null);

  const onPointerMove = (event: ReactPointerEvent<T>) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((event.clientY - rect.top) / rect.height, 0, 1);

    const rx = (0.5 - py) * maxDeg * 2;
    const ry = (px - 0.5) * maxDeg * 2;

    el.classList.add('is-tilting');
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--tilt-active', '1');
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove('is-tilting');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--tilt-active', '0');
  };

  return {
    ref,
    tiltHandlers: {
      onPointerMove,
      onPointerLeave: reset,
      onPointerCancel: reset,
      onPointerUp: (event: ReactPointerEvent<T>) => {
        if (event.pointerType === 'touch') reset();
      },
    },
  };
}

/**
 * Gentle magnetic pull toward the pointer on fine-pointer desktop devices.
 * Respects reduced motion and resets cleanly on leave/blur.
 */
export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(strength = 0.24) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const tick = () => {
      cx = lerp(cx, tx, 0.22);
      cy = lerp(cy, ty, 0.22);
      if (Math.abs(cx) < 0.05 && Math.abs(cy) < 0.05 && tx === 0 && ty === 0) {
        el.style.transform = '';
        rafId = 0;
        return;
      }
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      tx = clamp(dx * strength, -12, 12);
      ty = clamp(dy * strength, -9, 9);
      start();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      start();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('blur', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('blur', onLeave);
      el.style.transform = '';
    };
  }, [strength]);

  return ref;
}

/**
 * Observes a section and calls `onProgress(0..1)` as it scrolls through the
 * viewport. Used for continuous scroll-linked progress rails and parallax.
 */
export function useElementScrollProgress<T extends HTMLElement>(
  onProgress: (progress: number) => void,
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.85;
      const end = vh * 0.25 - rect.height * 0.35;
      const raw = (start - rect.top) / Math.max(1, start - end);
      onProgress(clamp(raw, 0, 1));
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [onProgress]);

  return ref;
}
