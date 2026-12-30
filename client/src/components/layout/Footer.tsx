import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { Container } from '@/components/ui/Section';
import { ColorBar, RegistrationMark } from '@/components/ui/PrintMarks';
import { mailto, site, telHref } from '@/config/site';
import { featuredServices } from '@/data/services';
import { useLanguage } from '@/i18n';
import { serviceName } from '@/i18n/services';

/** Site footer: brand, contact details, service and page links, plus kinetic wordmark band. */
export function Footer() {
  const { t, language } = useLanguage();
  const wordRef = useRef<HTMLDivElement | null>(null);

  const quickLinks = [
    { to: '/work', label: t('nav.work') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
    { to: '/privacy', label: t('footer.privacy') },
    { to: '/image-credits', label: t('footer.credits') },
  ];

  const onWordMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = wordRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--wx', `${((event.clientX - rect.left) / Math.max(1, rect.width)) * 100}%`);
    el.style.setProperty('--wy', `${((event.clientY - rect.top) / Math.max(1, rect.height)) * 100}%`);
  };

  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="stripes h-1.5" aria-hidden="true" />
      <div className="bg-print-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <Container className="relative pt-16 pb-10 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-6 max-w-sm leading-relaxed text-mute-2">
              {t('footer.tagline')}. {t('footer.blurb')}
            </p>
            <dl className="mt-8 space-y-3 text-sm">
              <div className="flex items-baseline gap-3">
                <dt className="eyebrow w-16 shrink-0 text-mute-2">{t('footer.phone')}</dt>
                <dd>
                  <a href={telHref()} className="link-underline font-semibold text-paper">
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline gap-3">
                <dt className="eyebrow w-16 shrink-0 text-mute-2">{t('footer.email')}</dt>
                <dd>
                  <a href={mailto()} className="link-underline text-paper/90">
                    {site.email.primary}
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline gap-3">
                <dt className="eyebrow w-16 shrink-0 text-mute-2">{t('footer.gstin')}</dt>
                <dd className="tabular text-paper/90">{site.gstin}</dd>
              </div>
              {site.address && (
                <div className="flex items-baseline gap-3">
                  <dt className="eyebrow w-16 shrink-0 text-mute-2">{t('contact.address')}</dt>
                  <dd className="text-paper/90">{site.address}</dd>
                </div>
              )}
            </dl>
          </div>

          <nav aria-label="Services" className="lg:col-span-4">
            <h2 className="eyebrow flex items-center gap-2 text-accent">
              <RegistrationMark className="size-3.5" />
              {t('footer.services')}
            </h2>
            <ul className="mt-6 grid gap-2.5 text-sm">
              {featuredServices.slice(0, 6).map((service) => (
                <li key={service.slug}>
                  <Link to={`/services/${service.slug}`} className="link-underline text-paper/85 hover:text-paper">
                    {serviceName(language, service.slug, service.name)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="link-underline font-semibold text-accent">
                  {t('common.viewAll')} →
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Site" className="lg:col-span-3">
            <h2 className="eyebrow flex items-center gap-2 text-accent">
              <ColorBar className="w-10" />
              {t('footer.company')}
            </h2>
            <ul className="mt-6 grid gap-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="link-underline text-paper/85 hover:text-paper">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Oversized interactive studio wordmark */}
        <div
          ref={wordRef}
          onPointerMove={onWordMove}
          className="mt-14 select-none border-t border-paper/10 pt-8 text-center"
          aria-hidden="true"
        >
          <p className="footer-wordmark font-display text-[clamp(3.6rem,17.5vw,14rem)] leading-[0.82] font-black tracking-[-0.045em] uppercase">
            PIONEER
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-paper/12 pt-8 text-xs text-mute-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Pioneer Enterprises. {t('footer.rights')}</p>
          <p>
            {t('footer.illustrative')}{' '}
            <Link to="/image-credits" className="link-underline text-paper/80">
              {t('footer.credits')}
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  );
}
