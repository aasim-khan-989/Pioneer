import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, LayoutGrid } from 'lucide-react';
import { Container, Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { buttonStyles } from '@/components/ui/Button';
import { RegistrationMark } from '@/components/ui/PrintMarks';
import { PageHeader } from '@/components/layout/PageHeader';
import { ServiceCard } from './ServiceCard';
import { ServiceMiniCard } from './ServiceMiniCard';
import { Gallery3D } from '@/features/home/Gallery3D';
import type { PortfolioCategory, PortfolioItem } from '@/data/portfolio';
import { serviceGroups, servicesInGroup, type Service } from '@/data/services';
import { breadcrumbSchema } from '@/lib/schema';
import { useLanguage } from '@/i18n';
import { usePageMeta } from '@/lib/seo';
import { prefersReducedMotion, supportsWebGL } from '@/lib/webgl';
import { cn } from '@/lib/utils';
import { Suspense } from 'react';

const GROUP_TO_PORTFOLIO_CATEGORY: Record<Service['group'], PortfolioCategory> = {
  'design-print': 'print',
  signage: 'signage',
  laser: 'laser',
  awards: 'awards',
  'large-format': 'large-format',
};

/** All sixteen services, grouped by department. */
export function ServicesPage() {
  const { t } = useLanguage();

  usePageMeta({
    title: 'Services — Printing, Signage, Laser & More',
    description:
      'All Pioneer Enterprises services: 4-colour printing, digital and acrylic sign boards, laser cutting and engraving, trophies, mementos, number plates, offset, screen and flex printing, stickers, lamination and more.',
    path: '/services',
    jsonLd: breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
    ]),
  });

  const allServices = serviceGroups.reduce<readonly Service[]>((acc, group) => [...acc, ...servicesInGroup(group.slug)], []);
  const plates: readonly PortfolioItem[] = allServices.map((service) => ({
    id: service.slug,
    image: service.image,
    title: service.name,
    service: service.slug,
    category: GROUP_TO_PORTFOLIO_CATEGORY[service.group],
    alt: service.imageAlt,
  }));

  const [webglEnabled, setWebglEnabled] = useState(false);
  const [workView, setWorkView] = useState<'grid' | '3d'>('grid');

  useEffect(() => {
    const can3D = supportsWebGL() && !prefersReducedMotion();
    setWebglEnabled(can3D);
  }, []);

  return (
    <>
      <PageHeader
        eyebrow={t('nav.services')}
        title={
          <>
            {t('services.title1')} <span className="accent-serif">{t('services.titleAccent')}</span>
          </>
        }
        description={t('services.description')}
      >
        <Link to="/contact" className={buttonStyles({ variant: 'primary' })}>
          {t('nav.quote')}
        </Link>
      </PageHeader>

      {/* Browse mode switcher */}
      {webglEnabled && (
        <Section theme="paper" className="-mt-6 pb-0 sm:-mt-8">
          <Container>
            <div className="flex items-center justify-between gap-4 rounded-sm border border-ink/15 bg-paper-2 px-4 py-3">
              <p className="eyebrow flex items-center gap-2 text-ink">
                <RegistrationMark className="size-3.5 text-accent-2" />
                Browse all {allServices.length} services
              </p>
              <div className="inline-flex rounded-sm border border-ink/20 bg-paper p-1" role="group" aria-label="Browse mode">
                <button
                  type="button"
                  onClick={() => setWorkView('grid')}
                  aria-pressed={workView === 'grid'}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-bold tracking-wide uppercase transition-all duration-200',
                    workView === 'grid' ? 'bg-ink text-paper shadow-sm' : 'text-ink/70 hover:text-ink',
                  )}
                >
                  <LayoutGrid className="size-3.5" strokeWidth={2} />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setWorkView('3d')}
                  aria-pressed={workView === '3d'}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-bold tracking-wide uppercase transition-all duration-200',
                    workView === '3d' ? 'bg-ink text-paper shadow-sm' : 'text-ink/70 hover:text-ink',
                  )}
                >
                  <Box className="size-3.5" strokeWidth={2} />
                  3D Stage
                </button>
              </div>
            </div>
          </Container>
        </Section>
      )}

      {workView === '3d' && webglEnabled ? (
        <Section theme="paper-2" className="pb-24 pt-2">
          <Container>
            <Suspense
              fallback={
                <div className="grid h-[460px] place-items-center rounded-md border border-ink/15 bg-ink text-paper">
                  <p className="eyebrow text-accent">Loading 3D Gallery…</p>
                </div>
              }
            >
              <Gallery3D items={plates} onFallback={() => setWorkView('grid')} />
            </Suspense>
          </Container>
        </Section>
      ) : (
        <>
          {serviceGroups.map((group, groupIndex) => {
            const items = servicesInGroup(group.slug);
            const last = groupIndex === serviceGroups.length - 1;
            return (
              <Section key={group.slug} theme={groupIndex % 2 === 0 ? 'paper' : 'paper-2'} className={last ? 'pb-24' : undefined}>
                <Container>
                  <SectionHeading
                    eyebrow={`Department 0${groupIndex + 1}`}
                    size="md"
                    title={
                      <>
                        {group.name} <span className="text-mute-2">· {group.blurb}</span>
                      </>
                    }
                  />
                  <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((service, index) => (
                      <Reveal key={service.slug} delay={index * 50} variant="scale">
                        <ServiceCard service={service} compact revealDelay={Math.min(index * 55, 300)} />
                      </Reveal>
                    ))}
                  </div>
                  {!last && (
                    <p className="mt-10 flex items-center gap-2.5 text-sm text-mute">
                      <RegistrationMark className="size-3.5 text-accent-2" />
                      Next department below
                    </p>
                  )}
                </Container>
              </Section>
            );
          })}
        </>
      )}

      <Section theme="ink" className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="display-md">{t('services.needHelpTitle', 'Not sure which service fits?')}</h2>
              <p className="mt-2 max-w-xl text-mute-2">{t('services.needHelpBody', 'Describe the job in a sentence — we will match it to the right process and come back with options.')}</p>
            </div>
            <ServiceMiniCard />
          </div>
        </Container>
      </Section>
    </>
  );
}