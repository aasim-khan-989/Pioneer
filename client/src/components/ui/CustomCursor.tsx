import { useEffect, useRef, useState } from 'react';
import { lerp, prefersReducedMotion } from '@/lib/webgl';
import { cn } from '@/lib/utils';

/**
 * Precision registration cursor for desktop fine-pointer devices only.
 * Displays contextual micro-labels (`VIEW`, `DRAG`, `QUOTE`) over elements
 * annotated with `data-cursor="..."`. Completely inert on touch devices.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState('');
  const [isHover, setIsHover] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let rafId = 0;
    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let active = false;

    const tick = () => {
      rx = lerp(rx, mx, 0.16);
      ry = lerp(ry, my, 0.16);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      }

      if (active) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (event: PointerEvent) => {
      mx = event.clientX;
      my = event.clientY;
      setVisible(true);
      start();

      const target = event.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      if (cursorEl) {
        const nextLabel = cursorEl.dataset.cursor ?? '';
        setLabel(nextLabel);
        setIsHover(true);
        return;
      }

      const interactive = target?.closest('a, button, input, select, textarea, [role="button"]');
      setLabel('');
      setIsHover(Boolean(interactive));
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);
    const onLeave = () => {
      setVisible(false);
      setLabel('');
      setIsHover(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="cursor-layer" aria-hidden="true">
      <div
        ref={ringRef}
        className={cn(
          'cursor-ring',
          isHover && !label && 'is-hover',
          label && 'is-labeled',
          isPressed && 'is-pressed',
        )}
        style={{ opacity: visible ? 1 : 0 }}
      >
        {label ? <span>{label}</span> : null}
      </div>
      <div
        ref={dotRef}
        className="cursor-dot"
        style={{ opacity: visible && !label ? 1 : 0 }}
      />
    </div>
  );
}
