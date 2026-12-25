import { Link } from 'react-router-dom';
import { ArrowUpRight, Phone } from 'lucide-react';
import { Container, Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { Button, buttonStyles } from '@/components/ui/Button';
import { ColorBar, CornerMarks, RegistrationMark } from '@/components/ui/PrintMarks';
import { Pic } from '@/components/media/Pic';
import { ServiceCard } from '@/features/services/ServiceCard';
import { useInquiry } from '@/components/inquiry/InquiryProvider';
import { featuredServices, serviceGroups } from '@/data/services';
import { portfolioItems } from '@/data/portfolio';
import { localBusinessSchema, webSiteSchema } from '@/lib/schema';
import { usePageMeta } from '@/lib/seo';
import { site, telHref } from '@/config/site';
import { track } from '@/lib/analytics';

const WHY = [
  {
    title: 'Everything under one roof',
    body: 'Design, printing, signage, laser work and finishing sit together, so jobs move without waiting on third parties.',
  },
  {
    title: 'One conversation, start to finish',
    body: 'The person who takes your brief is the person who sees it through production — no handoffs between suppliers.',
  },
  {
    title: 'Right process for the job',
    body: 'Offset, screen, digital, eco-solvent or flex: each job is matched to the process that suits its size and quantity.',
  },
  {
    title: 'Finished, not just printed',
    body: 'Cutting, engraving, lamination and mounting happen here too, so work arrives ready to use.',
  },
];

const PROCESS = [
  { step: '01', title: 'Share your requirement', body: 'Send an inquiry with the service, quantity and a short description — or simply call us.' },
  { step: '02', title: 'Discuss and finalise', body: 'We clarify sizes, materials and finish, confirm the cost and timeline, and prepare the artwork.' },
  { step: '03', title: 'Production', body: 'Your job is produced on the right machine for it, with the finish you chose.' },
  { step: '04', title: 'Collect or receive', body: 'Approve the finished work and take it forward — delivery can be discussed for larger jobs.' },
];

export function HomePage() {
  usePageMeta({
    title: 'Total Digital & Printing Solution',
    description:
      'Pioneer Enterprises is a one-stop print, signage and fabrication studio: colour printing, digital and acrylic sign boards, laser cutting and engraving, trophies, stickers and flex banner printing.',
    path: '/',
    jsonLd: [localBusinessSchema(), webSiteSchema()],
  });

  const { openInquiry } = useInquiry();
  const selectedWork = portfolioItems.slice(0, 5);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="stripes absolute inset-x-0 top-0 h-1" aria-hidden="true" />
        <Container className="grid gap-14 pt-32 pb-16 sm:pt-40 lg:grid-cols-12 lg:gap-10 lg:pb-24">
          <div className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-2.5 text-accent">
              <ColorBar className="w-10" />
              {site.tagline}
            </p>
            <h1 className="display-xl mt-6">
              Design. Print. Cut.
              <br />
              Engrave.{' '}
              <span className="accent-serif text-accent">Bring it to life.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-mute-2">{site.description}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button size="lg" onClick={() => openInquiry()} withArrow>
                Get a Quote
              </Button>
              <Link
                to="/services"
                className={buttonStyles({ variant: 'outline-light', size: 'lg' })}
                onClick={() => track('cta_click', { target: 'explore-services' })}
              >
                Explore Our Services
              </Link>
            </div>
            <a
              href={telHref()}
              className="mt-9 inline-flex items-center gap-3 text-sm text-mute-2 transition-colors hover:text-paper"
            >
              <span className="grid size-9 place-items-center rounded-sm border border-paper/25">
                <Phone className="size-4" strokeWidth={1.75} />
              </span>
              <span>
                <span className="block text-xs font-semibold tracking-wide uppercase">Call us directly</span>
                <span className="tabular font-semibold text-paper">{site.phone.display}</span>
              </span>
            </a>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative">
              <CornerMarks className="text-accent" />
              <div className="relative aspect-4/5 overflow-hidden rounded-sm bg-ink-2 sm:aspect-3/2 lg:aspect-4/5">
                <Pic
                  id="hero/press-banner"
                  alt="A large-format printer feeding a long printed banner"
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="h-full w-full object-cover"
                  label="Wide-format printing"
                />
              </div>
              <div className="absolute -bottom-5 -left-5 hidden bg-accent px-5 py-4 text-ink sm:block">
                <p className="font-display text-2xl leading-none font-extrabold tracking-tight">16</p>
                <p className="eyebrow mt-1.5 text-[0.625rem]">services in-house</p>
              </div>
            </div>
          </div>
        </Container>

        {/* Service marquee */}
        <div className="marquee border-t border-paper/12 py-4" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {[
                  'Flex & Banner Printing',
                  'Acrylic Sign Boards',
                  'Laser Cutting',
                  'Laser Engraving',
                  'Trophies',
                  'Offset Printing',
                  'Screen Printing',
                  'Stickers',
                  'Digital Sign Boards',
                  'Eco-Solvent Printing',
                ].map((item) => (
                  <span key={`${copy}-${item}`} className="flex items-center">
                    <span className="px-6 font-display text-sm font-bold tracking-[0.08em] whitespace-nowrap text-paper/85 uppercase">
                      {item}
                    </span>
                    <RegistrationMark className="size-3 text-accent" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Introduction ─────────────────────────────────────────────────── */}
      <Section theme="paper">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-2.5 text-ink">
                <RegistrationMark className="size-3.5" />
                Who we are
              </p>
              <h2 className="display-lg mt-5">
                One studio for design, print, <span className="accent-serif">signage</span> and fabrication.
              </h2>
            </Reveal>
            <Reveal delay={120} className="lg:col-span-7 lg:pt-14">
              <p className="text-lg leading-relaxed text-mute">
                Pioneer Enterprises brings creative design and hands-on production together. From a visiting card to a
                building-sized banner, from an acrylic lobby sign to an engraved memento — we take a brief, shape it
                into artwork, and produce it on the right machine for the job.
              </p>
              <p className="mt-5 leading-relaxed text-mute">
                Everything listed on this site is produced in-house: four-colour printing, digital and acrylic
                signage, laser cutting and engraving, awards, stickers, lamination and large-format flex printing.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/about" className={buttonStyles({ variant: 'dark' })}>
                  More about us
                </Link>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* ── Featured services ────────────────────────────────────────────── */}
      <Section theme="paper-2">
        <Container>
          <SectionHeading
            eyebrow="What we do"
            title={
              <>
                Featured <span className="accent-serif">services</span>
              </>
            }
            description="Seven of the sixteen services we handle every day — each with its own page, examples and a quick way to ask for a quote."
            action={
              <Link to="/services" className={buttonStyles({ variant: 'outline' })}>
                View all services
              </Link>
            }
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <Reveal key={service.slug} delay={index * 60}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Why choose ───────────────────────────────────────────────────── */}
      <Section theme="ink">
        <Container>
          <SectionHeading
            onDark
            eyebrow="Why Pioneer"
            title={
              <>
                Built to handle the <span className="accent-serif">whole job</span>
              </>
            }
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-paper/15 bg-paper/15 sm:grid-cols-2">
            {WHY.map((item, index) => (
              <Reveal key={item.title} delay={index * 70} className="bg-ink">
                <div className="h-full p-8">
                  <p className="tabular font-display text-sm font-bold text-accent">0{index + 1}</p>
                  <h3 className="display-sm mt-4">{item.title}</h3>
                  <p className="mt-3 leading-relaxed text-mute-2">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Selected work ────────────────────────────────────────────────── */}
      <Section theme="paper">
        <Container>
          <SectionHeading
            eyebrow="Our work"
            title={
              <>
                A look at the <span className="accent-serif">output</span>
              </>
            }
            description="Illustrative examples of the kinds of jobs each service produces. Real project photographs will replace these as they become available."
            action={
              <Link to="/work" className={buttonStyles({ variant: 'outline' })}>
                Open full gallery
              </Link>
            }
          />
        </Container>
        <Container className="mt-12">
          <div className="grid gap-4 sm:grid-cols-6 lg:grid-cols-12">
            {selectedWork.map((item, index) => (
              <Reveal
                key={item.id}
                delay={index * 60}
                className={
                  index === 0
                    ? 'sm:col-span-4 lg:col-span-7'
                    : index === 1
                      ? 'sm:col-span-2 lg:col-span-5'
                      : index === 2
                        ? 'sm:col-span-3 lg:col-span-4'
                        : index === 3
                          ? 'sm:col-span-3 lg:col-span-4'
                          : 'sm:col-span-6 lg:col-span-4'
                }
              >
                <Link
                  to={`/services/${item.service}`}
                  className="group relative block overflow-hidden rounded-sm bg-paper-3"
                >
                  <div className={index === 0 ? 'aspect-3/2' : 'aspect-4/3'}>
                    <Pic
                      id={item.image}
                      alt={item.alt}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-10 text-paper">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <ArrowUpRight className="size-4 shrink-0 text-accent" strokeWidth={2} />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Capabilities ─────────────────────────────────────────────────── */}
      <Section theme="paper-2">
        <Container>
          <SectionHeading
            eyebrow="Capabilities"
            title={
              <>
                Five departments, <span className="accent-serif">one workflow</span>
              </>
            }
            description="Every service belongs to a department that shares machines, materials and people with the others."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {serviceGroups.map((group, index) => (
              <Reveal key={group.slug} delay={index * 60}>
                <div className="flex h-full flex-col border-t-2 border-ink pt-5">
                  <p className="tabular text-xs font-bold text-mute">0{index + 1}</p>
                  <h3 className="display-sm mt-2">{group.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{group.blurb}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Process ──────────────────────────────────────────────────────── */}
      <Section theme="paper">
        <Container>
          <SectionHeading
            eyebrow="How it works"
            title={
              <>
                From brief to <span className="accent-serif">finished job</span>
              </>
            }
          />
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((item, index) => (
              <li key={item.step}>
                <Reveal delay={index * 70}>
                  <div className="border-t border-ink/20 pt-5">
                    <p className="font-display text-4xl font-extrabold tracking-tight text-accent-2">{item.step}</p>
                    <h3 className="display-sm mt-3">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-mute">{item.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* ── CTA band ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-accent text-ink">
        <div className="stripes absolute inset-y-0 right-0 hidden w-24 opacity-90 lg:block" aria-hidden="true" />
        <Container className="py-16 sm:py-20">
          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="display-lg">
                Have something to <span className="accent-serif">print, cut or engrave?</span>
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink/80">
                Tell us the service, size and quantity — we will come back with a clear quote and timeline.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-4">
              <Button size="lg" variant="dark" onClick={() => openInquiry()} withArrow>
                Get a Quote
              </Button>
              <a href={telHref()} className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                <Phone className="size-4" strokeWidth={1.75} />
                {site.phone.display}
              </a>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
