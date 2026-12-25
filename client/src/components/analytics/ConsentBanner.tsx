import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getConsent, setConsent, trackPageView, useConsent } from '@/lib/analytics';

/**
 * Consent banner for first-party analytics. No analytics request is ever sent
 * before the visitor chooses — and choosing is never a dark pattern: both
 * options are equal buttons.
 */
export function ConsentBanner() {
  const consent = useConsent();
  const [visible, setVisible] = useState(false);

  // Slide in a beat after load so the first paint is not interrupted.
  useEffect(() => {
    if (getConsent() !== null) return;
    const timer = window.setTimeout(() => setVisible(true), 900);
    return () => window.clearTimeout(timer);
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
      className="fixed inset-x-3 bottom-3 z-50 animate-fade-up sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-md"
    >
      <div className="border border-paper/15 bg-ink p-5 text-paper shadow-2xl sm:p-6">
        <p className="eyebrow text-accent">Quick question</p>
        <p className="mt-2.5 text-sm leading-relaxed text-paper/90">
          May we count anonymous visits to improve this website? No ads, no third-party trackers, no personal data.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => choose('granted')}
            className="h-11 flex-1 cursor-pointer rounded-sm bg-accent px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent-2"
          >
            Allow
          </button>
          <button
            type="button"
            onClick={() => choose('denied')}
            className="h-11 flex-1 cursor-pointer rounded-sm border border-paper/35 px-5 text-sm font-semibold text-paper transition-colors hover:bg-paper/10"
          >
            No thanks
          </button>
        </div>
        <p className="mt-4 text-xs text-mute-2">
          Read more in our{' '}
          <Link to="/privacy" className="link-underline text-paper/85">
            privacy notice
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
