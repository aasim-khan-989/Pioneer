import { Link } from 'react-router-dom';
import { Container, Section } from '@/components/ui/Section';
import { buttonStyles } from '@/components/ui/Button';
import { ColorBar } from '@/components/ui/PrintMarks';
import { ROUTES } from '@/config/site';

/** Shared 404 page (also used when a service slug does not exist). */
export function NotFoundPage() {
  return (
    <Section theme="ink" className="flex min-h-[70dvh] items-center">
      <Container>
        <p className="eyebrow flex items-center gap-2.5 text-accent">
          <ColorBar className="w-10" />
          404 — off the register
        </p>
        <h1 className="display-lg mt-5 max-w-3xl text-paper">
          This page seems to have <span className="accent-serif">slipped out of the sheet.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-mute-2">
          The address may be mistyped, or the page has moved. Everything on the site is reachable from here:
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          {ROUTES.filter((route) => route.path !== '/privacy').map((route) => (
            <Link
              key={route.path}
              to={route.path}
              className={buttonStyles({ variant: 'outline-light', size: 'sm' })}
            >
              {route.label}
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
