import { Link } from 'react-router-dom';
import { buttonStyles } from '@/components/ui/Button';

/**
 * Small helper used at the bottom of the services listing — keeps the CTA
 * import surface tiny and the page file readable.
 */
export function ServiceMiniCard() {
  return (
    <Link to="/contact" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
      Talk to us about it
    </Link>
  );
}
