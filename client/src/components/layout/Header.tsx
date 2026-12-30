import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { LanguageSwitcher } from './LanguageSwitcher';
import { buttonStyles } from '@/components/ui/Button';
import { ROUTES } from '@/config/site';
import { useLanguage } from '@/i18n';
import { cn } from '@/lib/utils';

/**
 * Sticky site header. Transparent while over a page's dark opening band, then
 * frosted ink glass on scroll with a CMYK-to-yellow live scroll-progress rail.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useLanguage();

  const NAV = [
    { to: '/services', label: t('nav.services') },
    { to: '/work', label: t('nav.work') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter,box-shadow] duration-300 ease-out-expo',
          scrolled || menuOpen
            ? 'bg-ink/88 shadow-[0_1px_0_0_rgba(246,243,236,0.14)] backdrop-blur-md'
            : 'bg-transparent',
        )}
      >
        <div className="container-x flex h-20 items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'link-underline text-sm font-semibold tracking-tight text-paper/85 transition-colors hover:text-paper',
                    isActive && 'text-accent',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitcher />
            <Link to="/contact" className={buttonStyles({ variant: 'primary', size: 'sm' })}>
              {t('nav.quote')}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t('nav.menu')}
            aria-expanded={menuOpen}
            className="grid size-11 cursor-pointer place-items-center rounded-sm text-paper transition-colors hover:bg-paper/10 active:scale-95 lg:hidden"
          >
            <Menu className="size-6" strokeWidth={1.75} />
          </button>
        </div>

        {/* Continuous CMYK-to-accent scroll progress hairline */}
        <span className="scroll-rail" aria-hidden="true" />
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} items={NAV} />
    </>
  );
}

/** Static routes plus the service catalog, used by the mobile menu and sitemap. */
export function siteNavRoutes() {
  return ROUTES;
}
