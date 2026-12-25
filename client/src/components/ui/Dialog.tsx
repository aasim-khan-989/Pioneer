import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Element id used as the dialog's accessible name. */
  labelledBy: string;
  children: ReactNode;
  className?: string;
  /** Hide the default close button (for overlays with their own controls). */
  hideClose?: boolean;
}

/**
 * Accessible modal built on the native <dialog> element: focus trapping,
 * Escape-to-close and a top-layer backdrop come from the platform.
 */
export function Dialog({ open, onClose, labelledBy, children, className, hideClose = false }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Lock page scroll while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onCancel={onClose}
      onClick={(event) => {
        // A click whose target is the <dialog> itself landed on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-visible bg-transparent p-0 text-ink',
        'backdrop:bg-ink/80 backdrop:backdrop-blur-sm',
        'open:animate-fade-up',
        className,
      )}
    >
      <div className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-md bg-paper shadow-2xl">
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 z-10 grid size-10 cursor-pointer place-items-center rounded-sm bg-ink/90 text-paper transition-colors duration-150 hover:bg-ink focus-visible:outline-accent"
          >
            <X className="size-5" strokeWidth={1.75} />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
}
