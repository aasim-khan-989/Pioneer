import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { Container } from '@/components/ui/Section';
import { ColorBar, RegistrationMark } from '@/components/ui/PrintMarks';
import { mailto, site, telHref } from '@/config/site';
import { featuredServices } from '@/data/services';

const QUICK_LINKS = [
  { to: '/work', label: 'Our Work' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/image-credits', label: 'Image Credits' },
];

/** Site footer: brand, contact details, service and page links, legal line. */
export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="stripes h-1.5" aria-hidden="true" />
      <Container className="py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-6 max-w-sm leading-relaxed text-mute-2">
              {site.tagline}. {site.description}
            </p>
            <dl className="mt-8 space-y-3 text-sm">
              <div className="flex items-baseline gap-3">
                <dt className="eyebrow w-16 shrink-0 text-mute-2">Call</dt>
                <dd>
                  <a href={telHref()} className="link-underline font-semibold text-paper">
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline gap-3">
                <dt className="eyebrow w-16 shrink-0 text-mute-2">Email</dt>
                <dd>
                  <a href={mailto()} className="link-underline text-paper/90">
                    {site.email.primary}
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline gap-3">
                <dt className="eyebrow w-16 shrink-0 text-mute-2">GSTIN</dt>
                <dd className="tabular text-paper/90">{site.gstin}</dd>
              </div>
              {site.address && (
                <div className="flex items-baseline gap-3">
                  <dt className="eyebrow w-16 shrink-0 text-mute-2">Visit</dt>
                  <dd className="text-paper/90">{site.address}</dd>
                </div>
              )}
            </dl>
          </div>

          <nav aria-label="Services" className="lg:col-span-4">
            <h2 className="eyebrow flex items-center gap-2 text-accent">
              <RegistrationMark className="size-3.5" />
              Services
            </h2>
            <ul className="mt-6 grid gap-2.5 text-sm">
              {featuredServices.slice(0, 6).map((service) => (
                <li key={service.slug}>
                  <Link to={`/services/${service.slug}`} className="link-underline text-paper/85 hover:text-paper">
                    {service.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="link-underline font-semibold text-accent">
                  All 16 services →
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Site" className="lg:col-span-3">
            <h2 className="eyebrow flex items-center gap-2 text-accent">
              <ColorBar className="w-10" />
              Site
            </h2>
            <ul className="mt-6 grid gap-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="link-underline text-paper/85 hover:text-paper">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-paper/12 pt-8 text-xs text-mute-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Pioneer Enterprises. All rights reserved.</p>
          <p>
            Photographs shown are licensed stock images used as illustrative examples.{' '}
            <Link to="/image-credits" className="link-underline text-paper/80">
              Image credits
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  );
}
