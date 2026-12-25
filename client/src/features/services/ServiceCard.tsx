import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Pic } from '@/components/media/Pic';
import { groupOf, type Service } from '@/data/services';
import { useLanguage } from '@/i18n';
import { serviceName, serviceSummary } from '@/i18n/services';
import { cn } from '@/lib/utils';

interface ServiceCardProps {
  service: Service;
  className?: string;
  /** Uses a shorter aspect ratio for dense grids. */
  compact?: boolean;
}

/** Photo card for a service — used on the home and services pages. */
export function ServiceCard({ service, className, compact = false }: ServiceCardProps) {
  const group = groupOf(service);
  const { t, language } = useLanguage();
  const name = serviceName(language, service.slug, service.name);
  const summary = serviceSummary(language, service.slug, service.summary);
  return (
    <Link
      to={`/services/${service.slug}`}
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-sm bg-paper shadow-[0_1px_0_0_rgba(16,16,19,0.08)] transition-shadow duration-300 hover:shadow-[0_10px_30px_-12px_rgba(16,16,19,0.35)]',
        className,
      )}
    >
      <div className={cn('relative overflow-hidden bg-paper-3', compact ? 'aspect-16/10' : 'aspect-4/3')}>
        <Pic
          id={service.image}
          alt={service.imageAlt}
          label={service.shortName}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
        />
        <span className="absolute top-3 left-3 bg-ink/85 px-2.5 py-1 text-[0.625rem] font-bold tracking-[0.14em] text-paper uppercase">
          {group.name}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg leading-snug font-bold tracking-tight text-ink">{name}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mute">{summary}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-ink">
          {t('common.learnMore')}
          <ArrowUpRight className="size-4 text-accent-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
        </span>
      </div>
    </Link>
  );
}
