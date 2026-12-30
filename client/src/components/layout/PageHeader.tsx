import type { ReactNode } from 'react';
import { Container } from '@/components/ui/Section';
import { ColorBar, CornerMarks } from '@/components/ui/PrintMarks';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  /** Optional actions rendered under the description. */
  children?: ReactNode;
  className?: string;
}

/**
 * Dark opening band used at the top of every inner page. Keeps the transparent
 * sticky header legible and carries the architectural print-grid atmosphere.
 */
export function PageHeader({ eyebrow, title, description, children, className }: PageHeaderProps) {
  return (
    <header className={cn('relative overflow-hidden bg-ink pt-36 pb-16 text-paper sm:pb-20', className)}>
      <div className="stripes absolute inset-x-0 top-0 h-1" aria-hidden="true" />
      <div className="bg-print-grid pointer-events-none absolute inset-0 opacity-85" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-accent/10 blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative">
        <div className="relative">
          <CornerMarks className="hidden text-accent/35 sm:block" />
          <div className="sm:p-4">
            <p className="eyebrow animate-fade-up flex items-center gap-2.5 text-accent">
              <ColorBar className="w-10" />
              {eyebrow}
            </p>
            <h1 className="display-lg animate-fade-up mt-5 max-w-4xl [animation-delay:80ms]">{title}</h1>
            {description && (
              <p className="animate-fade-up mt-5 max-w-2xl text-lg leading-relaxed text-mute-2 [animation-delay:160ms]">
                {description}
              </p>
            )}
            {children && (
              <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-4 [animation-delay:230ms]">
                {children}
              </div>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}
