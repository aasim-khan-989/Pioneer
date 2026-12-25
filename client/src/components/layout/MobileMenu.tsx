import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Logo } from './Logo';
import { LanguageRow } from './LanguageSwitcher';
import { telHref, mailto, site } from '@/config/site';
import { useLanguage } from '@/i18n';
import { cn } from '@/lib/utils';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  items: ReadonlyArray<{ to: string; label: string }>;
}

/** Full-screen navigation overlay for small screens. */
export function MobileMenu({ open, onClose, items }: MobileMenuProps) {
  const { t } = useLanguage();
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col bg-ink text-paper transition-[opacity,visibility] duration-300 ease-out-expo lg:hidden',
        open ? 'visible opacity-100' : 'invisible opacity-0',
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
    >
      <div className="container-x flex h-20 shrink-0 items-center justify-between">
        <Logo asSpan />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="grid size-11 cursor-pointer place-items-center rounded-sm text-paper transition-colors hover:bg-paper/10"
        >
          <X className="size-6" strokeWidth={1.75} />
        </button>
      </div>

      <nav aria-label="Mobile" className="container-x flex-1 overflow-y-auto pt-6 pb-10">
        <ul className="divide-y divide-paper/12 border-y border-paper/12">
          {items.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onClose}
                className="flex items-center justify-between py-5 font-display text-2xl font-bold tracking-tight text-paper transition-colors hover:text-accent"
              >
                {item.label}
                <span aria-hidden="true" className="text-accent">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <LanguageRow />
        </div>

        <div className="mt-10 space-y-3">
          <a href={telHref()} className="flex items-center gap-3 text-lg font-semibold text-paper">
            <span className="eyebrow w-20 text-mute-2">Call</span>
            {site.phone.display}
          </a>
          <a href={mailto()} className="flex items-center gap-3 text-sm text-mute-2">
            <span className="eyebrow w-20 text-mute-2">Email</span>
            {site.email.primary}
          </a>
        </div>

        <Link
          to="/contact"
          onClick={onClose}
          className="mt-10 flex h-14 items-center justify-center rounded-sm bg-accent font-semibold text-ink"
        >
          {t('nav.quote')}
        </Link>
      </nav>
    </div>
  );
}
