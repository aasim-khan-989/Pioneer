import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { RegistrationMark } from './PrintMarks';

interface SectionHeadingProps {
  /** Short uppercase label shown above the title. */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Where the heading block sits. */
  align?: 'left' | 'center';
  /** Right-aligned slot for a link or button on wide screens. */
  action?: ReactNode;
  className?: string;
  /** Visual weight of the title. */
  size?: 'lg' | 'md';
  /** Set on dark sections so secondary text stays readable. */
  onDark?: boolean;
}

/**
 * Shared heading block for page sections: hairline rule, eyebrow with a
 * registration mark, display title and optional lead paragraph.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  className,
  size = 'lg',
  onDark = false,
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'border-t pt-6',
        onDark ? 'border-paper/15' : 'border-ink/15',
        centered && 'text-center',
        className,
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            'eyebrow flex items-center gap-2.5',
            onDark ? 'text-accent' : 'text-ink',
            centered && 'justify-center',
          )}
        >
          <RegistrationMark className="size-3.5" />
          {eyebrow}
        </p>
      )}
      <div
        className={cn(
          'mt-5 flex flex-col gap-6',
          !centered && 'lg:flex-row lg:items-end lg:justify-between',
        )}
      >
        <div className={cn('max-w-3xl', centered && 'mx-auto')}>
          <h2 className={size === 'lg' ? 'display-lg' : 'display-md'}>{title}</h2>
          {description && (
            <p
              className={cn(
                'mt-5 max-w-2xl text-lg leading-relaxed',
                onDark ? 'text-mute-2' : 'text-mute',
                centered && 'mx-auto',
              )}
            >
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
