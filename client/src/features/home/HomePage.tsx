import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Box, LayoutGrid, Phone } from 'lucide-react';
import { Container, Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { SplitText } from '@/components/ui/SplitText';
import { PrintRenderFrame } from '@/components/ui/PrintRenderFrame';
import { Button, buttonStyles } from '@/components/ui/Button';
import { ColorBar, CornerMarks, RegistrationMark } from '@/components/ui/PrintMarks';
import { Pic } from '@/components/media/Pic';
import { ServiceCard } from '@/features/services/ServiceCard';
import { ProcessTimeline } from './ProcessTimeline';
import { HERO_SLIDES } from './heroSlides';
import { useInquiry } from '@/components/inquiry/InquiryProvider';
import { featuredServices, serviceGroups } from '@/data/services';
import { portfolioItems } from '@/data/portfolio';
import { localBusinessSchema, webSiteSchema } from '@/lib/schema';
import { usePageMeta } from '@/lib/seo';
import { site, telHref } from '@/config/site';
import { track } from '@/lib/analytics';
import { prefersReducedMotion, supportsWebGL } from '@/lib/webgl';
import { useLanguage } from '@/i18n';
import { cn } from '@/lib/utils';

const HeroScene3D = lazy(() =>
  import('./HeroScene3D').then((mod) => ({ default: mod.HeroScene3D })),
);
const Gallery3D = lazy(() =>
  import('./Gallery3D').then((mod) => ({ default: mod.Gallery3D })),
);

const WHY_KEYS = ['one', 'two', 'three', 'four'] as const;

export function HomePage() {
  usePageMeta({
    title: 'Total Digital & Printing Solution',
    description:
      'Pioneer Enterprises is a one-stop print, signage and fabrication studio: colour printing, digital and acrylic sign boards, laser cutting and engraving, trophies, stickers and flex banner printing.',
    path: '/',
    jsonLd: [localBusinessSchema(), webSiteSchema()],
  });

  const { openInquiry } = useInquiry();
  const { t } = useLanguage();
  const selectedWork = portfolioItems.slice(0, 8);
  const gridWork = portfolioItems.slice(0, 5);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroSlotRef = useRef<HTMLDivElement | null>(null);

  const [webglEnabled, setWebglEnabled] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [workView, setWorkView] = useState<'3d' | 'grid'>('grid');

  useEffect(() => {
    const can3D = supportsWebGL() && !prefersReducedMotion();
    setWebglEnabled(can3D);
    if (can3D) {
      setWorkView('3d');
    }
  }, []);

  // Gentle auto-cycle across hero showcase slides until the user picks one
  useEffect(() => {
    if (!webglEnabled || !heroReady || !autoCycle) return;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [webglEnabled, heroReady, autoCycle]);

  const activeSlide = HERO_SLIDES[heroSlideIdx] ?? HERO_SLIDES[0]!;

  return (
    <>
      {/* ── Hero (Three.js CMYK Sculpture + Shader-Rendered Print Sheet) ── */}
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden bg-ink text-paper"
      >
        <div className="stripes absolute inset-x-0 top-0 z-20 h-1" aria-hidden="true" />
        <div className="bg-print-grid pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />
        {/* Soft ambient radial atmosphere */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 size-[34rem] rounded-full bg-accent/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-0 bottom-0 size-[28rem] rounded-full bg-process-cyan/10 blur-3xl"
          aria-hidden="true"
        />

        {/* Single unified full-hero WebGL canvas */}
        {webglEnabled && (
          <Suspense fallback={null}>
            <HeroScene3D
              containerRef={heroSectionRef}
              slotRef={heroSlotRef}
              activeIndex={heroSlideIdx}
              onReady={() => setHeroReady(true)}
            />
          </Suspense>
        )}

        <Container className="relative z-10 grid items-center gap-10 pt-28 pb-12 sm:pt-32 lg:grid-cols-12 lg:gap-10 lg:pb-16">
          <div className="lg:col-span-7">
            <p className="eyebrow animate-fade-up flex items-center gap-2.5 text-accent">
              <ColorBar className="w-10" />
              {site.tagline}
            </p>
            <h1 className="display-xl mt-6">
              <SplitText text={t('hero.title1')} immediate delay={120} stagger={55} />
              <br />
              <SplitText text={t('hero.title2')} immediate delay={280} stagger={55} />{' '}
              <span className="accent-serif text-accent">
                <SplitText text={t('hero.titleAccent')} immediate delay={360} stagger={48} />
              </span>
            </h1>
            <p className="animate-fade-up mt-7 max-w-xl text-lg leading-relaxed text-mute-2 [animation-delay:420ms]">
              {t('hero.description')}
            </p>
            <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-4 [animation-delay:520ms]">
              <Button size="lg" onClick={() => openInquiry()} withArrow data-cursor="QUOTE">
                {t('hero.quote')}
              </Button>
              <Link
                to="/services"
                className={buttonStyles({ variant: 'outline-light', size: 'lg' })}
                onClick={() => track('cta_click', { target: 'explore-services' })}
              >
                {t('hero.explore')}
              </Link>
            </div>
            <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-6 [animation-delay:620ms]">
              <a
                href={telHref()}
                className="group inline-flex items-center gap-3 text-sm text-mute-2 transition-colors hover:text-paper"
              >
                <span className="grid size-10 place-items-center rounded-sm border border-paper/25 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                  <Phone className="size-4" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block text-xs font-semibold tracking-wide uppercase">{t('hero.call')}</span>
                  <span className="tabular font-semibold text-paper">{site.phone.display}</span>
                </span>
              </a>

              <span className="hidden h-8 w-px bg-paper/15 sm:block" aria-hidden="true" />
              <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-paper/65 uppercase">
                <span className="live-dot" aria-hidden="true" />
                {webglEnabled ? 'Live 3D Print Render' : 'Studio Showcase'}
              </span>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative">
              <div className="relative p-1.5">
                {/* Outer crop marks symmetrically framing the hero 3D shader sheet */}
                <CornerMarks className="z-20 text-accent" />
                {/* Placeholder slot synced pixel-accurately with the WebGL 3D shader sheet */}
                <div
                  ref={heroSlotRef}
                  data-cursor="VIEW"
                  className={cn(
                    'relative aspect-4/5 overflow-hidden rounded-sm sm:aspect-3/2 lg:aspect-[4/4.2] lg:max-h-[520px]',
                    heroReady ? 'bg-transparent' : 'bg-ink-2',
                  )}
                >
                  <Link
                    to={`/services/${activeSlide.serviceSlug}`}
                    aria-label={`Explore ${activeSlide.label}`}
                    className={cn(
                      'block h-full w-full transition-opacity duration-500',
                      heroReady ? 'opacity-0' : 'opacity-100',
                    )}
                  >
                    <Pic
                      id={activeSlide.image}
                      alt={activeSlide.alt}
                      loading="eager"
                      fetchPriority="high"
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className="h-full w-full object-cover"
                      label={activeSlide.label}
                    />
                  </Link>
                </div>

                {/* Interactive live shader plate badge */}
                <Link
                  to={`/services/${activeSlide.serviceSlug}`}
                  className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-xs border border-paper/20 bg-ink/75 px-3 py-1.5 text-[0.625rem] font-bold tracking-[0.14em] text-paper uppercase backdrop-blur-md transition-colors hover:border-accent hover:text-accent"
                >
                  <span>{String(heroSlideIdx + 1).padStart(2, '0')} · {activeSlide.label}</span>
                  <ArrowUpRight className="size-3 text-accent" strokeWidth={2.25} />
                </Link>
              </div>

              {/* Floating metric plate (business fact: 16 services in-house) */}
              <div
                className="pointer-events-none absolute -bottom-5 -left-5 z-20 hidden rounded-xs bg-accent px-5 py-4 text-ink shadow-[0_18px_36px_-12px_rgba(16,16,19,0.65)] sm:block"
                style={{ animation: 'float-slow 5.2s ease-in-out infinite' }}
              >
                <p className="font-display text-2xl leading-none font-extrabold tracking-tight">16</p>
                <p className="eyebrow mt-1.5 text-[0.625rem]">{t('hero.servicesInHouse')}</p>
              </div>
            </div>

            {/* Interactive proof sheet switcher — triggers live GLSL scanline cross-print */}
            <div
              className="relative z-20 mt-6 flex flex-wrap items-center gap-1.5 sm:pl-20"
              role="group"
              aria-label="Preview studio craft"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === heroSlideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setAutoCycle(false);
                      setHeroSlideIdx(idx);
                    }}
                    className={cn(
                      'cursor-pointer rounded-xs border px-2.5 py-1.5 text-[0.625rem] font-bold tracking-[0.11em] whitespace-nowrap uppercase transition-all duration-300 active:scale-95',
                      active
                        ? 'border-accent bg-accent text-ink shadow-[0_6px_20px_-6px_rgba(255,194,31,0.5)]'
                        : 'border-paper/20 bg-ink-2/70 text-paper/70 backdrop-blur-sm hover:border-paper/50 hover:text-paper',
                    )}
                  >
                    {String(idx + 1).padStart(2, '0')} {slide.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Container>

        {/* Scroll-velocity reactive service marquee */}
        <div className="marquee relative z-10 border-t border-paper/12 bg-ink/70 py-4 backdrop-blur-sm" aria-hidden="true">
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
      <Section theme="paper" className="relative overflow-hidden">
        <div className="bg-print-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <Container className="relative">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal variant="left" className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-2.5 text-ink">
                <RegistrationMark className="size-3.5 text-accent-2" />
                {t('home.whoWeAre')}
              </p>
              <h2 className="display-lg mt-4">
                <SplitText text={t('home.introTitle')} stagger={45} />
              </h2>
            </Reveal>
            <Reveal delay={120} className="lg:col-span-7 lg:pt-14">
              <p className="text-lg leading-relaxed text-mute">{t('home.intro1')}</p>
              <p className="mt-5 leading-relaxed text-mute">{t('home.intro2')}</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/about" className={buttonStyles({ variant: 'dark' })}>
                  {t('common.moreAbout')}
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
            eyebrow={t('home.featuredEyebrow')}
            title={
              <>
                <SplitText text={t('home.featuredTitle1')} stagger={45} />{' '}
                <span className="accent-serif">{t('home.featuredTitle2')}</span>
              </>
            }
            description={t('home.featuredDescription')}
            action={
              <Link to="/services" className={buttonStyles({ variant: 'outline' })}>
                {t('common.viewAll')}
              </Link>
            }
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <Reveal key={service.slug} delay={index * 65} variant="scale">
                <ServiceCard service={service} revealDelay={Math.min(index * 70, 320)} />
              </Reveal>
            ))}

            {/* Balances the 7 featured cards into a crisp 3 × 3 showcase grid */}
            <Reveal delay={280} variant="scale" className="sm:col-span-2 lg:col-span-2">
              <Link
                to="/services"
                data-cursor="ALL"
                className="group relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-sm bg-ink p-8 text-paper shadow-[0_1px_0_0_rgba(16,16,19,0.12)] transition-[shadow,transform] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_24px_48px_-18px_rgba(16,16,19,0.45)] sm:p-10"
              >
                <div className="bg-print-grid pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />
                <div
                  className="pointer-events-none absolute -right-16 -bottom-16 size-64 rounded-full bg-accent/15 blur-3xl transition-transform duration-700 ease-out-expo group-hover:scale-125"
                  aria-hidden="true"
                />
                <CornerMarks className="p-2 text-accent/40 transition-colors duration-300 group-hover:text-accent" />

                <div className="relative flex items-center justify-between gap-4">
                  <p className="eyebrow flex items-center gap-2 text-accent">
                    <ColorBar className="w-8" />
                    Full Catalog
                  </p>
                  <p className="tabular font-display text-4xl font-extrabold tracking-tight text-accent sm:text-5xl">
                    16
                  </p>
                </div>

                <div className="relative mt-8 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
                  <div className="max-w-md">
                    <h3 className="display-md text-paper">
                      {t('services.needHelpTitle')}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-mute-2">
                      {t('services.needHelpBody')}
                    </p>
                  </div>
                  <span className="btn-tactile inline-flex h-12 shrink-0 items-center gap-2 rounded-sm bg-accent px-6 text-sm font-semibold text-ink transition-colors group-hover:bg-accent-2">
                    {t('common.viewAll')}
                    <ArrowUpRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2}
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* ── Why choose ───────────────────────────────────────────────────── */}
      <Section theme="ink" className="relative overflow-hidden">
        <div className="bg-print-grid pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />
        <Container className="relative">
          <SectionHeading
            onDark
            eyebrow={t('home.whyEyebrow')}
            title={
              <>
                <SplitText text={t('home.whyTitle1')} stagger={42} />{' '}
                <span className="accent-serif text-accent">{t('home.whyTitle2')}</span>
              </>
            }
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-paper/15 bg-paper/15 sm:grid-cols-2">
            {WHY_KEYS.map((key, index) => (
              <Reveal key={key} delay={index * 75} className="bg-ink">
                <div className="group h-full p-8 transition-colors duration-500 hover:bg-ink-2 sm:p-10">
                  <div className="flex items-center justify-between">
                    <p className="tabular font-display text-sm font-bold text-accent">0{index + 1}</p>
                    <RegistrationMark className="size-4 text-paper/20 transition-transform duration-500 ease-out-expo group-hover:rotate-90 group-hover:text-accent" />
                  </div>
                  <h3 className="display-sm mt-5 transition-transform duration-300 ease-out-expo group-hover:translate-x-1">
                    {t(`home.why.${key}Title`)}
                  </h3>
                  <p className="mt-3 leading-relaxed text-mute-2">{t(`home.why.${key}Body`)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Selected work (Interactive 3D Stage + Editorial Grid toggle) ─── */}
      <Section theme="paper">
        <Container>
          <SectionHeading
            eyebrow={t('home.workEyebrow')}
            title={
              <>
                <SplitText text={t('home.workTitle1')} stagger={42} />{' '}
                <span className="accent-serif">{t('home.workTitle2')}</span>
              </>
            }
            description={t('home.workDescription')}
            action={
              <div className="flex flex-wrap items-center gap-3">
                {webglEnabled && (
                  <div
                    className="inline-flex rounded-sm border border-ink/20 bg-paper-2 p-1"
                    role="group"
                    aria-label="Gallery view mode"
                  >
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
                  </div>
                )}
                <Link to="/work" className={buttonStyles({ variant: 'outline' })}>
                  {t('common.openGallery')}
                </Link>
              </div>
            }
          />
        </Container>
        <Container className="mt-12">
          {workView === '3d' && webglEnabled ? (
            <Suspense
              fallback={
                <div className="grid h-[460px] place-items-center rounded-md border border-ink/15 bg-ink text-paper">
                  <p className="eyebrow text-accent">Loading 3D Gallery…</p>
                </div>
              }
            >
              <Gallery3D items={selectedWork} onFallback={() => setWorkView('grid')} />
            </Suspense>
          ) : (
            <div className="grid gap-4 sm:grid-cols-6 lg:grid-cols-12">
              {gridWork.map((item, index) => (
                <Reveal
                  key={item.id}
                  delay={index * 60}
                  variant="scale"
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
                    <PrintRenderFrame
                      delay={index * 70}
                      tilt={5}
                      cursorLabel="VIEW"
                      className={index === 0 ? 'aspect-3/2' : 'aspect-4/3'}
                    >
                      <Pic
                        id={item.image}
                        alt={item.alt}
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.06]"
                      />
                    </PrintRenderFrame>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-t from-ink/90 to-transparent p-4 pt-12 text-paper">
                      <p className="text-sm font-semibold">{item.title}</p>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={2}
                      />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* ── Capabilities ─────────────────────────────────────────────────── */}
      <Section theme="paper-2">
        <Container>
          <SectionHeading
            eyebrow="Capabilities"
            title={
              <>
                <SplitText text="Five departments," stagger={42} />{' '}
                <span className="accent-serif">one workflow</span>
              </>
            }
            description="Every service belongs to a department that shares machines, materials and people with the others."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {serviceGroups.map((group, index) => (
              <Reveal key={group.slug} delay={index * 65}>
                <Link
                  to="/services"
                  className="group flex h-full flex-col border-t-2 border-ink pt-5 transition-colors duration-300 hover:border-accent-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="tabular text-xs font-bold text-mute group-hover:text-accent-2">0{index + 1}</p>
                    <ArrowUpRight
                      className="size-3.5 text-ink/30 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                      strokeWidth={2}
                    />
                  </div>
                  <h3 className="display-sm mt-2">{group.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{group.blurb}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Process (Scroll-linked laser progress rail) ──────────────────── */}
      <Section theme="paper">
        <Container>
          <SectionHeading
            eyebrow={t('home.processEyebrow')}
            title={
              <>
                <SplitText text={t('home.processTitle1')} stagger={42} />{' '}
                <span className="accent-serif">{t('home.processTitle2')}</span>
              </>
            }
          />
          <ProcessTimeline />
        </Container>
      </Section>

      {/* ── CTA band ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-accent text-ink">
        <div className="stripes absolute inset-y-0 right-0 hidden w-24 opacity-90 lg:block" aria-hidden="true" />
        <Container className="relative py-16 sm:py-20">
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
              <Button size="lg" variant="dark" onClick={() => openInquiry()} withArrow data-cursor="QUOTE">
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
