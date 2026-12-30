import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getConsent, setConsent, trackPageView, useConsent } from '@/lib/analytics';
import { useLanguage } from '@/i18n';

/**
 * Compact consent bar for first-party analytics. No analytics request is ever
 * sent before the visitor chooses — both options remain equal buttons.
 */
export function ConsentBanner() {
  const consent = useConsent();
  const [visible, setVisible] = useState(false);
  const { t } = useLanguage();

  // Reveal once the visitor scrolls past the hero fold (or after a short idle
  // pause) so the opening 3D hero and switcher controls remain unobstructed.
  useEffect(() => {
    if (getConsent() !== null) return;
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      setVisible(true);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
    const onScroll = () => {
      if (window.scrollY > 140) show();
    };
    const timer = window.setTimeout(show, 7000);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  if (consent !== null || !visible) return null;

  const choose = (choice: 'granted' | 'denied') => {
    setConsent(choice);
    if (choice === 'granted') trackPageView();
  };

  return (
    <div
      role="region"
      aria-label="Analytics consent"
      className="fixed inset-x-3 bottom-3 z-50 animate-fade-up sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-[calc(100%-3rem)] sm:max-w-3xl sm:-translate-x-1/2"
    >
      <div className="flex flex-col gap-4 rounded-sm border border-paper/15 bg-ink/95 p-4 text-paper shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5 sm:py-3.5">
        <div className="min-w-0">
          <p className="eyebrow text-[0.625rem] text-accent">{t('consent.title')}</p>
          <p className="mt-1 text-xs leading-relaxed text-paper/85">
            {t('consent.body')}{' '}
            <Link to="/privacy" className="link-underline whitespace-nowrap text-paper">
              {t('consent.learnMore')}
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 gap-2.5">
          <button
            type="button"
            onClick={() => choose('granted')}
            className="h-9 flex-1 cursor-pointer rounded-sm bg-accent px-4 text-xs font-semibold text-ink transition-colors hover:bg-accent-2 sm:flex-none"
          >
            {t('consent.accept')}
          </button>
          <button
            type="button"
            onClick={() => choose('denied')}
            className="h-9 flex-1 cursor-pointer rounded-sm border border-paper/35 px-4 text-xs font-semibold text-paper transition-colors hover:bg-paper/10 sm:flex-none"
          >
            {t('consent.decline')}
          </button>
        </div>
      </div>
    </div>
  );
}
