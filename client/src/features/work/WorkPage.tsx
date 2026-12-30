import { useMemo, useState } from 'react';
import { Container, Section } from '@/components/ui/Section';
import { Reveal } from '@/components/ui/Reveal';
import { PrintRenderFrame } from '@/components/ui/PrintRenderFrame';
import { Dialog } from '@/components/ui/Dialog';
import { CornerMarks, RegistrationMark } from '@/components/ui/PrintMarks';
import { Pic } from '@/components/media/Pic';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { useInquiry } from '@/components/inquiry/InquiryProvider';
import { portfolioByCategory, portfolioCategories, type PortfolioCategory, type PortfolioItem } from '@/data/portfolio';
import { site } from '@/config/site';
import { breadcrumbSchema } from '@/lib/schema';
import { usePageMeta } from '@/lib/seo';
import { track } from '@/lib/analytics';
import { useLanguage } from '@/i18n';
import { cn } from '@/lib/utils';

type Filter = PortfolioCategory | 'all';

/** Portfolio gallery with category filters, print-scan render cards and a lightbox. */
export function WorkPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<PortfolioItem | null>(null);
  const { openInquiry } = useInquiry();
  const { t } = useLanguage();

  usePageMeta({
    title: 'Our Work — Print, Signage & Fabrication Gallery',
    description:
      'Illustrative examples of print, signage, large-format, laser, awards and sticker work in the styles Pioneer Enterprises produces. Real project photographs will replace these over time.',
    path: '/work',
    jsonLd: breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Our Work', path: '/work' },
    ]),
  });

  const items = useMemo(() => portfolioByCategory(filter), [filter]);

  const choose = (next: Filter) => {
    setFilter(next);
    setActive(null);
    track('portfolio_filter', { category: next });
  };

  return (
    <>
      <PageHeader
        eyebrow={t('nav.work')}
        title={
          <>
            {t('work.title1')} <span className="accent-serif">{t('work.titleAccent')}</span>
          </>
        }
        description={
          site.portfolioIsIllustrative
            ? t('common.illustrativeNote')
            : t('work.description')
        }
      />

      <Section theme="paper" className="pb-24">
        <Container>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => choose('all')}
              aria-pressed={filter === 'all'}
              className={cn(
                'cursor-pointer rounded-sm border px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95',
                filter === 'all' ? 'border-ink bg-ink text-paper shadow-sm' : 'border-ink/25 text-ink hover:border-ink',
              )}
            >
              {t('work.all')}
            </button>
            {portfolioCategories.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => choose(category.slug)}
                aria-pressed={filter === category.slug}
                className={cn(
                  'cursor-pointer rounded-sm border px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95',
                  filter === category.slug
                    ? 'border-ink bg-ink text-paper shadow-sm'
                    : 'border-ink/25 text-ink hover:border-ink',
                )}
              >
                {category.label}
              </button>
            ))}
          </div>

          {/* Masonry-style grid */}
          <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
            {items.map((item, index) => (
              <Reveal key={`${filter}-${item.id}`} delay={Math.min(index, 8) * 45} variant="scale">
                <button
                  type="button"
                  onClick={() => setActive(item)}
                  className="group relative block w-full cursor-pointer overflow-hidden rounded-sm bg-paper-3 text-left transition-transform duration-300 active:scale-[0.99]"
                  aria-label={`Open larger view: ${item.title}`}
                >
                  <PrintRenderFrame
                    delay={Math.min(index, 6) * 55}
                    tilt={5}
                    cursorLabel="OPEN"
                  >
                    <Pic
                      id={item.image}
                      alt={item.alt}
                      label={item.title}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
                    />
                  </PrintRenderFrame>
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 bg-gradient-to-t from-ink/90 to-transparent p-4 pt-12 text-paper">
                    <span className="text-sm font-semibold">{item.title}</span>
                    <span className="text-[0.625rem] font-bold tracking-[0.14em] text-accent uppercase">
                      {portfolioCategories.find((category) => category.slug === item.category)?.label}
                    </span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>

          <p className="mt-10 flex items-center gap-2.5 text-sm text-mute">
            <RegistrationMark className="size-3.5 text-accent-2" />
            Photographs are licensed stock images used as illustrative examples — see{' '}
            <a href="/image-credits" className="link-underline font-semibold text-ink">
              image credits
            </a>
            .
          </p>
        </Container>
      </Section>

      {/* Lightbox */}
      <Dialog open={active !== null} onClose={() => setActive(null)} labelledBy="lightbox-title" className="max-w-4xl">
        {active && (
          <figure>
            <div className="relative bg-ink">
              <CornerMarks className="text-accent" />
              <Pic id={active.image} alt={active.alt} label={active.title} className="max-h-[70dvh] w-full object-contain" />
            </div>
            <figcaption className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="lightbox-title" className="font-display text-lg font-bold tracking-tight">
                  {active.title}
                </h2>
                <p className="mt-1 text-xs text-mute">{active.alt}</p>
              </div>
              <Button size="sm" onClick={() => openInquiry(active.service)} withArrow>
                Ask about this
              </Button>
            </figcaption>
          </figure>
        )}
      </Dialog>
    </>
  );
}
