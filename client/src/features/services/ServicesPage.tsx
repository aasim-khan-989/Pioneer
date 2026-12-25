import { Link } from 'react-router-dom';
import { Container, Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { buttonStyles } from '@/components/ui/Button';
import { RegistrationMark } from '@/components/ui/PrintMarks';
import { PageHeader } from '@/components/layout/PageHeader';
import { ServiceCard } from './ServiceCard';
import { ServiceMiniCard } from './ServiceMiniCard';
import { serviceGroups, servicesInGroup } from '@/data/services';
import { breadcrumbSchema } from '@/lib/schema';
import { usePageMeta } from '@/lib/seo';

/** All sixteen services, grouped by department. */
export function ServicesPage() {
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

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title={
          <>
            Sixteen services. <span className="accent-serif">One studio.</span>
          </>
        }
        description="Design, print, signage, laser work, awards and finishing — organised into five departments that share one workflow. Open any service for details and a quick quote."
      >
        <Link to="/contact" className={buttonStyles({ variant: 'primary' })}>
          Ask for a quote
        </Link>
      </PageHeader>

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
                  <Reveal key={service.slug} delay={index * 50}>
                    <ServiceCard service={service} compact />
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

      <Section theme="ink" className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="display-md">Not sure which service fits?</h2>
              <p className="mt-2 max-w-xl text-mute-2">
                Describe the job in a sentence — we will match it to the right process and come back with options.
              </p>
            </div>
            <ServiceMiniCard />
          </div>
        </Container>
      </Section>
    </>
  );
}
