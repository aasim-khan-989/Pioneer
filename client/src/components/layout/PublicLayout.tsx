import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ConsentBanner } from '@/components/analytics/ConsentBanner';
import { IntroCurtain } from '@/components/ui/IntroCurtain';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { useScrollProgress } from '@/lib/motion';
import { trackPageView } from '@/lib/analytics';

/** Chrome for every public page, plus smooth scroll telemetry, custom cursor and intro curtain. */
export function PublicLayout() {
  const { pathname } = useLocation();
  useScrollProgress();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    trackPageView(pathname);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <IntroCurtain />
      <CustomCursor />
      <div className="grain-overlay" aria-hidden="true" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ConsentBanner />
    </div>
  );
}
