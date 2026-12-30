import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Container, Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { PrintRenderFrame } from '@/components/ui/PrintRenderFrame';
import { Button, buttonStyles } from '@/components/ui/Button';
import { ColorBar, CornerMarks, RegistrationMark } from '@/components/ui/PrintMarks';
import { Pic } from '@/components/media/Pic';
import { ServiceCard } from './ServiceCard';
import { NotFoundPage } from '@/features/pages/NotFoundPage';
import { useInquiry } from '@/components/inquiry/InquiryProvider';
import { getService, groupOf, relatedServices, servicesInGroup } from '@/data/services';
import { getImageCredit } from '@/data/images';
import { breadcrumbSchema, serviceSchema } from '@/lib/schema';
import { usePageMeta } from '@/lib/seo';
import { site, telHref } from '@/config/site';
import { serviceTitle } from '@/data/services';
import { useLanguage } from '@/i18n';
import { serviceName, serviceSummary } from '@/i18n/services';

/** Data-driven detail page for one of the sixteen services. */
export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const service = getService(slug);
  const { openInquiry } = useInquiry();
  const { t, language } = useLanguage();
  const localisedName = service ? serviceName(language, service.slug, service.name) : '';
  const localisedSummary = service ? serviceSummary(language, service.slug, service.summary) : '';

  usePageMeta({
    title: service ? serviceTitle(service, site.city) : 'Service not found',
    description: service?.summary ?? 'Service not found.',
    path: `/services/${slug ?? ''}`,
    image: service ? `/assets/images/${service.image}-1600.jpg` : undefined,
    jsonLd: service
      ? [serviceSchema(service), breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
          { name: service.name, path: `/services/${service.slug}` },
        ])]
      : undefined,
    noIndex: !service,
  });

  if (!service) {
    return <NotFoundPage />;
  }

  const group = groupOf(service);
  const related = relatedServices(service);
  const siblings = servicesInGroup(group.slug).filter((item) => item.slug !== service.slug);
  const credit = getImageCredit(service.image);

  return (
    <>
      {/* Opening band */}
      <header className="relative overflow-hidden bg-ink pt-36 pb-14 text-paper sm:pb-20">
        <div className="stripes absolute inset-x-0 top-0 h-1" aria-hidden="true" />
        <div className="bg-print-grid pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />
        <Container className="relative">
          <nav aria-label="Breadcrumb" className="text-xs text-mute-2">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link to="/" className="link-underline hover:text-paper">
                  {t('nav.home')}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to="/services" className="link-underline hover:text-paper">
                  {t('nav.services')}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-paper/90">
                {localisedName}
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-2.5 text-accent">
                <ColorBar className="w-10" />
                {group.name}
              </p>
              <h1 className="display-lg mt-5">{localisedName}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-mute-2">{localisedSummary}</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Button size="lg" onClick={() => openInquiry(service.slug)} withArrow>
                  {t('common.getQuote')}
                </Button>
                <a href={telHref()} className={buttonStyles({ variant: 'outline-light', size: 'lg' })}>
                  {t('common.callNow')} {site.phone.display}
                </a>
              </div>
            </div>
            <div className="relative lg:col-span-5">
              <div className="relative">
                <CornerMarks className="z-10 text-accent" />
                <PrintRenderFrame
                  immediate
                  tilt={6}
                  className="aspect-4/3 overflow-hidden rounded-sm bg-ink-2 lg:aspect-4/5"
                >
                  <Pic
                    id={service.image}
                    alt={service.imageAlt}
                    label={service.shortName}
                    loading="eager"
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="h-full w-full object-cover"
                  />
                </PrintRenderFrame>
              </div>
            </div>
          </div>
        </Container>
      </header>

      {/* Description + details */}
      <Section theme="paper">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-2.5 text-ink">
                <RegistrationMark className="size-3.5" />
                About this service
              </p>
              {language !== 'en' && (
                <p className="mt-4 border-l-2 border-accent pl-4 text-sm leading-relaxed text-mute">
                  {t('lang.note')}
                </p>
              )}
              <div className="mt-6 space-y-5 text-lg leading-relaxed text-mute">
                {service.description.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              <h2 className="display-md mt-12">What you gain</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 rounded-sm border border-ink/12 bg-paper-2 p-4">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2.5} />
                    <span className="text-sm leading-relaxed font-medium text-ink">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="lg:col-span-5">
              <div className="border border-ink/15 bg-paper-2 p-7">
                <h2 className="font-display text-lg font-bold tracking-tight">Typical applications</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {service.applications.map((application) => (
                    <li
                      key={application}
                      className="rounded-sm border border-ink/20 bg-paper px-3 py-1.5 text-xs font-semibold text-ink"
                    >
                      {application}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 border-t border-ink/12 pt-6">
                  <p className="text-sm leading-relaxed text-mute">
                    {t('services.shareDetails', 'Share your size, quantity and deadline — we will confirm the right process and quote for it.')}
                  </p>
                  <Button className="mt-5 w-full" onClick={() => openInquiry(service.slug)} withArrow>
                    {t('common.getQuote')}
                  </Button>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-mute-2">
                {credit ? (
                  <>
                    Illustrative stock photograph by{' '}
                    <a href={credit.photoUrl} target="_blank" rel="noreferrer" className="link-underline">
                      {credit.author}
                    </a>{' '}
                    on Unsplash.
                  </>
                ) : (
                  'Illustrative image.'
                )}
              </p>
            </aside>
          </div>
        </Container>
      </Section>

      {/* Related services */}
      {related.length > 0 && (
        <Section theme="paper-2">
          <Container>
            <SectionHeading
              eyebrow={t('services.related')}
              size="md"
              title={
                <>
                  Often ordered <span className="accent-serif">together</span>
                </>
              }
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, index) => (
                <Reveal key={item.slug} delay={index * 50}>
                  <ServiceCard service={item} compact />
                </Reveal>
              ))}
            </div>
            {siblings.length > related.length && (
              <p className="mt-8 text-sm text-mute">
                Also in {group.name}:{' '}
                {siblings
                  .filter((item) => !related.some((rel) => rel.slug === item.slug))
                  .map((item, index) => (
                    <span key={item.slug}>
                      {index > 0 && ' · '}
                      <Link to={`/services/${item.slug}`} className="link-underline font-semibold text-ink">
                        {item.shortName}
                      </Link>
                    </span>
                  ))}
              </p>
            )}
          </Container>
        </Section>
      )}

      {/* CTA */}
      <Section theme="ink" className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="display-md">Ready to start your {service.shortName.toLowerCase()} job?</h2>
              <p className="mt-2 max-w-xl text-mute-2">
                Send the details — sizes, quantity, deadline — and we will reply with a clear quote.
              </p>
            </div>
            <Button size="lg" onClick={() => openInquiry(service.slug)} withArrow>
              {t('common.getQuote')}
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
