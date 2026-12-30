import { Link } from 'react-router-dom';
import { Container, Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { PrintRenderFrame } from '@/components/ui/PrintRenderFrame';
import { Button, buttonStyles } from '@/components/ui/Button';
import { CornerMarks, RegistrationMark } from '@/components/ui/PrintMarks';
import { Pic } from '@/components/media/Pic';
import { PageHeader } from '@/components/layout/PageHeader';
import { useInquiry } from '@/components/inquiry/InquiryProvider';
import { serviceGroups } from '@/data/services';
import { site, telHref, mailto } from '@/config/site';
import { breadcrumbSchema, localBusinessSchema } from '@/lib/schema';
import { usePageMeta } from '@/lib/seo';
import { useLanguage } from '@/i18n';

const PRINCIPLES = [
  {
    title: 'Made here, checked here',
    body: 'Design sits next to the machines. Files are prepared by people who know how the output will be produced, so problems are caught before they cost time or material.',
  },
  {
    title: 'The right process, not the only process',
    body: 'Offset for volume, screen for durability, digital for speed, solvent and eco-solvent for outdoor flex, laser for precision. We match the method to the job and say so plainly.',
  },
  {
    title: 'Plain quotations',
    body: 'Quotes state the specification, quantity and timeline. If something about a job is unclear, we ask before we start rather than after.',
  },
  {
    title: 'Long relationships over quick jobs',
    body: 'Most of our work comes from repeat customers — schools, shops, offices and event organisers who come back because the last job was right.',
  },
];

export function AboutPage() {
  const { openInquiry } = useInquiry();
  const { t } = useLanguage();

  usePageMeta({
    title: 'About Us — A Complete Print & Production Studio',
    description:
      'Pioneer Enterprises (Total Digital & Printing Solution) combines design, printing, signage, laser fabrication and finishing under one roof. GSTIN 27AKVPK6457A1ZU.',
    path: '/about',
    jsonLd: [
      localBusinessSchema(),
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ]),
    ],
  });

  return (
    <>
      <PageHeader
        eyebrow={t('nav.about')}
        title={
          <>
            {t('about.title1')} <span className="accent-serif">{t('about.titleAccent')}</span>
          </>
        }
        description={`${site.name} — ${site.tagline}. One studio where design, print, signage, laser work and finishing happen side by side.`}
      />

      {/* Story */}
      <Section theme="paper">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-2.5 text-ink">
                <RegistrationMark className="size-3.5" />
                What we do
              </p>
              <h2 className="display-lg mt-5">
                From a visiting card to a <span className="accent-serif">building wrap</span>
              </h2>
              <div className="mt-7 space-y-5 text-lg leading-relaxed text-mute">
                <p>
                  Pioneer Enterprises is a digital printing and production studio offering design and fabrication as
                  one service. Customers bring an idea, a sketch or a finished file — and leave with the printed,
                  cut, engraved or mounted result.
                </p>
                <p>
                  The work falls into five departments: colour design and printing (offset, screen, digital and
                  12×18 sheets), signage (digital, acrylic and number plates), laser cutting and engraving, awards
                  and mementos, and large-format printing with flex, eco-solvent and solvent machines plus
                  finishing such as lamination and sticker cutting.
                </p>
                <p>
                  Because the same studio handles the artwork and the production, a job does not get handed
                  between suppliers. Details are checked against the final output — which is usually where the
                  difference shows.
                </p>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative">
                <CornerMarks className="z-10 text-accent-2" />
                <PrintRenderFrame tilt={5} className="aspect-4/5 overflow-hidden rounded-sm bg-paper-3">
                  <Pic
                    id="about/design-desk"
                    alt="A designer's desk with colour samples and tools"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="h-full w-full object-cover"
                    label="Design desk"
                  />
                </PrintRenderFrame>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <PrintRenderFrame delay={120} tilt={6} className="aspect-square overflow-hidden rounded-sm bg-paper-3">
                  <Pic
                    id="about/colour-swatch"
                    alt="A colour swatch book opened to a page of swatches"
                    sizes="(min-width: 1024px) 20vw, 50vw"
                    className="h-full w-full object-cover"
                    label="Colour samples"
                  />
                </PrintRenderFrame>
                <PrintRenderFrame delay={200} tilt={6} className="aspect-square overflow-hidden rounded-sm bg-paper-3">
                  <Pic
                    id="about/paper-shelves"
                    alt="Shelves stacked with coloured paper"
                    sizes="(min-width: 1024px) 20vw, 50vw"
                    className="h-full w-full object-cover"
                    label="Paper stock"
                  />
                </PrintRenderFrame>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Principles */}
      <Section theme="ink">
        <Container>
          <SectionHeading
            onDark
            eyebrow="How we work"
            title={
              <>
                Four things we <span className="accent-serif">hold to</span>
              </>
            }
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-paper/15 bg-paper/15 sm:grid-cols-2">
            {PRINCIPLES.map((principle, index) => (
              <Reveal key={principle.title} delay={index * 60} className="bg-ink">
                <div className="h-full p-8">
                  <p className="tabular font-display text-sm font-bold text-accent">0{index + 1}</p>
                  <h3 className="display-sm mt-4">{principle.title}</h3>
                  <p className="mt-3 leading-relaxed text-mute-2">{principle.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Departments */}
      <Section theme="paper-2">
        <Container>
          <SectionHeading
            eyebrow="Departments"
            title={
              <>
                What sits under <span className="accent-serif">our roof</span>
              </>
            }
            description="Each department is a self-contained capability — together they cover most jobs a business, school or event needs."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {serviceGroups.map((group, index) => (
              <Reveal key={group.slug} delay={index * 60}>
                <div className="flex h-full flex-col border-t-2 border-ink pt-5">
                  <p className="tabular text-xs font-bold text-mute">0{index + 1}</p>
                  <h3 className="display-sm mt-2">{group.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{group.blurb}</p>
                  <Link to="/services" className="link-underline mt-4 text-sm font-semibold text-ink">
                    See services
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Facts + CTA */}
      <Section theme="paper" className="pb-24">
        <Container>
          <div className="grid gap-10 rounded-md border border-ink/15 bg-paper-2 p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <h2 className="display-md">Business details</h2>
              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-baseline gap-4 border-b border-ink/10 pb-4">
                  <dt className="eyebrow w-24 shrink-0 text-mute">Name</dt>
                  <dd className="font-semibold text-ink">{site.name}</dd>
                </div>
                <div className="flex items-baseline gap-4 border-b border-ink/10 pb-4">
                  <dt className="eyebrow w-24 shrink-0 text-mute">GSTIN</dt>
                  <dd className="tabular font-semibold text-ink">{site.gstin}</dd>
                </div>
                <div className="flex items-baseline gap-4 border-b border-ink/10 pb-4">
                  <dt className="eyebrow w-24 shrink-0 text-mute">Phone</dt>
                  <dd>
                    <a href={telHref()} className="link-underline font-semibold text-ink">
                      {site.phone.display}
                    </a>
                  </dd>
                </div>
                <div className="flex items-baseline gap-4">
                  <dt className="eyebrow w-24 shrink-0 text-mute">Email</dt>
                  <dd>
                    <a href={mailto()} className="link-underline font-semibold text-ink">
                      {site.email.primary}
                    </a>
                  </dd>
                </div>
              </dl>
              <p className="mt-6 text-xs leading-relaxed text-mute-2">
                Studio address, opening hours and service area will be published here once confirmed by the owner.
              </p>
            </div>
            <div className="flex flex-col items-start justify-center border-t border-ink/10 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
              <h2 className="display-md">
                Work with <span className="accent-serif">us</span>
              </h2>
              <p className="mt-3 leading-relaxed text-mute">
                Tell us what you need produced — a single item or a full run — and we will respond with a clear
                quotation.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button onClick={() => openInquiry()} withArrow>
                  Get a Quote
                </Button>
                <Link to="/services" className={buttonStyles({ variant: 'outline' })}>
                  Browse services
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
