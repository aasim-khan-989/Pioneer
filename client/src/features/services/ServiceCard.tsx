import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Pic } from '@/components/media/Pic';
import { PrintRenderFrame } from '@/components/ui/PrintRenderFrame';
import { type Service } from '@/data/services';
import { useLanguage } from '@/i18n';
import { serviceName, serviceSummary } from '@/i18n/services';
import { cn } from '@/lib/utils';

interface ServiceCardProps {
  service: Service;
  className?: string;
  /** Uses a shorter aspect ratio for dense grids. */
  compact?: boolean;
  /** Optional scanline reveal stagger delay in ms. */
  revealDelay?: number;
}

/** Tactile photo card for a service with live print-scan reveal and 3D tilt. */
export function ServiceCard({ service, className, compact = false, revealDelay = 0 }: ServiceCardProps) {
  const { language } = useLanguage();

  return (
    <Link
      to={`/services/${service.slug}`}
      data-cursor="VIEW"
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-sm bg-paper shadow-[0_1px_0_0_rgba(16,16,19,0.08)] transition-[shadow,transform] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_22px_44px_-18px_rgba(16,16,19,0.34)] active:translate-y-0 active:scale-[0.99]',
        className,
      )}
    >
      <PrintRenderFrame
        delay={revealDelay}
        tilt={4.5}
        className={cn('relative overflow-hidden bg-paper-3', compact ? 'aspect-16/10' : 'aspect-4/3')}
      >
        <Pic
          id={service.image}
          alt={service.imageAlt}
          label={service.shortName}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.06]"
        />
      </PrintRenderFrame>

      <div className="flex flex-1 items-start justify-between gap-3 border-t border-ink/10 p-5">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold tracking-tight text-ink transition-colors duration-300 group-hover:text-accent-2">
            {serviceName(language, service.slug, service.name)}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-mute">
            {serviceSummary(language, service.slug, service.tagline)}
          </p>
        </div>
        <ArrowUpRight
          className="mt-0.5 size-5 shrink-0 text-mute transition-all duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-2"
          strokeWidth={2}
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}