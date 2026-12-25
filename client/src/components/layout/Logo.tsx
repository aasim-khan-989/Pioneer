import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/ui/PrintMarks';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  /** Renders a span instead of a link, for use inside another link or button. */
  asSpan?: boolean;
}

/**
 * Brand lockup: the four-ink mark plus the PIONEER wordmark. A supplied logo
 * image can replace the mark later without touching anything else.
 */
export function Logo({ className, asSpan = false }: LogoProps) {
  const content = (
    <>
      <LogoMark className="size-8 shrink-0 text-paper" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-extrabold tracking-[-0.02em]">PIONEER</span>
        <span className="mt-1 text-[0.625rem] font-bold uppercase tracking-[0.28em] opacity-70">Enterprises</span>
      </span>
    </>
  );
  const classes = cn('inline-flex items-center gap-3 text-paper', className);

  if (asSpan) {
    return <span className={classes}>{content}</span>;
  }

  return (
    <Link to="/" aria-label="Pioneer Enterprises — home" className={cn(classes, 'shrink-0')}>
      {content}
    </Link>
  );
}
