import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'dark' | 'outline' | 'outline-light' | 'ghost' | 'ghost-light';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'group/btn inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm font-semibold tracking-[-0.01em] whitespace-nowrap transition-[background-color,color,border-color] duration-200 ease-out-expo select-none disabled:pointer-events-none disabled:opacity-55';

const VARIANTS: Record<ButtonVariant, string> = {
  /** Signal yellow — the main call to action. */
  primary: 'bg-accent text-ink hover:bg-accent-2',
  dark: 'bg-ink text-paper hover:bg-ink-3',
  outline: 'border border-ink/30 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-paper',
  'outline-light': 'border border-paper/35 bg-transparent text-paper hover:border-paper hover:bg-paper hover:text-ink',
  ghost: 'bg-transparent text-ink hover:bg-ink/8',
  'ghost-light': 'bg-transparent text-paper hover:bg-paper/10',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-6 text-[15px]',
  lg: 'h-14 px-8 text-base',
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  withArrow?: boolean;
  className?: string;
}

const ARROW = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4 shrink-0 transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
  >
    <path d="M4 12 12 4" />
    <path d="M5.5 4H12v6.5" />
  </svg>
);

/**
 * Class builder so router <Link>, <a> and <button> all render identically.
 */
export function buttonStyles(options: ButtonStyleOptions = {}): string {
  const { variant = 'primary', size = 'md', className } = options;
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

export function ButtonArrow() {
  return ARROW;
}

type NativeButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleOptions;

/** Button element. Use `buttonStyles()` with <Link> or <a> for navigation. */
export function Button({ variant, size, withArrow, className, type = 'button', children, ...rest }: NativeButtonProps) {
  return (
    <button type={type} className={buttonStyles({ variant, size, className })} {...rest}>
      {children}
      {withArrow && ARROW}
    </button>
  );
}
