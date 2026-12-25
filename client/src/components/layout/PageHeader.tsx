import type { ReactNode } from 'react';
import { Container } from '@/components/ui/Section';
import { ColorBar } from '@/components/ui/PrintMarks';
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
 * Dark opening band used at the top of every inner page. It keeps the
 * transparent-at-top sticky header legible and gives pages a consistent start.
 */
export function PageHeader({ eyebrow, title, description, children, className }: PageHeaderProps) {
  return (
    <header className={cn('relative overflow-hidden bg-ink pt-36 pb-16 text-paper sm:pb-20', className)}>
      <div className="stripes absolute inset-x-0 top-0 h-1" aria-hidden="true" />
      <Container>
        <p className="eyebrow flex items-center gap-2.5 text-accent">
          <ColorBar className="w-10" />
          {eyebrow}
        </p>
        <h1 className="display-lg mt-5 max-w-4xl">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mute-2">{description}</p>}
        {children && <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
      </Container>
    </header>
  );
}
