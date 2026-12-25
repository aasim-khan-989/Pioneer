import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ThemeName = 'paper' | 'paper-2' | 'ink' | 'accent';

const THEME_CLASSES: Record<ThemeName, string> = {
  paper: 'bg-paper text-ink',
  'paper-2': 'bg-paper-2 text-ink',
  ink: 'bg-ink text-paper',
  accent: 'bg-accent text-ink',
};

interface SectionProps {
  /** Colour scheme of the section. */
  theme?: ThemeName;
  id?: string;
  className?: string;
  /** Set false for sections that manage their own vertical spacing. */
  padded?: boolean;
  children: ReactNode;
}

/**
 * Full-width band with one of the four surface themes and consistent
 * vertical rhythm. Pages alternate themes to create pace.
 */
export function Section({ theme = 'paper', id, className, padded = true, children }: SectionProps) {
  return (
    <section id={id} className={cn(THEME_CLASSES[theme], padded && 'section-pad', className)}>
      {children}
    </section>
  );
}

interface ContainerProps {
  className?: string;
  as?: 'div' | 'header' | 'footer' | 'nav' | 'aside';
  children: ReactNode;
}

/** Centred content column with responsive gutters. */
export function Container({ className, as: Tag = 'div', children }: ContainerProps) {
  return <Tag className={cn('container-x', className)}>{children}</Tag>;
}
