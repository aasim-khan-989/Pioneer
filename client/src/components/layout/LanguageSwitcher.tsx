import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Check } from 'lucide-react';
import { LANGUAGES, useLanguage, type Language } from '@/i18n';
import { cn } from '@/lib/utils';

/** Compact dropdown for the desktop header. */
export function LanguageSwitcher({ dark = true }: { dark?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('nav.language')}
        aria-expanded={open}
        className={cn(
          'flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 text-sm font-semibold transition-colors',
          dark
            ? 'border-paper/25 text-paper/85 hover:border-paper hover:text-paper'
            : 'border-ink/25 text-ink hover:border-ink',
        )}
      >
        <Globe className="size-4" strokeWidth={1.75} />
        <span>{LANGUAGES.find((l) => l.code === language)?.native}</span>
        <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} strokeWidth={2} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-11 z-50 min-w-40 overflow-hidden rounded-sm border border-ink/15 bg-paper shadow-lg"
          role="menu"
        >
          {LANGUAGES.map((option) => (
            <button
              key={option.code}
              type="button"
              role="menuitemradio"
              aria-checked={language === option.code}
              onClick={() => {
                setLanguage(option.code as Language);
                setOpen(false);
              }}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:bg-ink/5',
                language === option.code && 'bg-ink/5',
              )}
            >
              <span>
                {option.native}
                <span className="ml-2 text-xs font-normal text-mute">{option.label}</span>
              </span>
              {language === option.code && <Check className="size-4 text-accent-2" strokeWidth={2} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Inline row of language buttons for the mobile menu. */
export function LanguageRow() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div>
      <p className="eyebrow text-mute-2">{t('nav.language')}</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {LANGUAGES.map((option) => (
          <button
            key={option.code}
            type="button"
            onClick={() => setLanguage(option.code as Language)}
            aria-pressed={language === option.code}
            className={cn(
              'cursor-pointer rounded-sm border px-2 py-2 text-sm font-semibold transition-colors',
              language === option.code
                ? 'border-accent bg-accent text-ink'
                : 'border-paper/25 text-paper/85 hover:border-paper',
            )}
          >
            {option.native}
          </button>
        ))}
      </div>
    </div>
  );
}
