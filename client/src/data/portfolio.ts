/**
 * Portfolio data. Until the owner supplies photographs of real work these are
 * licensed stock photos used as *illustrative examples* of the kind of output
 * each category produces — never presented as Pioneer Enterprises' own projects,
 * and never given invented client names, dates or locations.
 *
 * Images come from the credits list in data/images.ts.
 */
export type PortfolioCategory = 'signage' | 'large-format' | 'print' | 'laser' | 'awards' | 'stickers';

export interface PortfolioCategoryInfo {
  slug: PortfolioCategory;
  label: string;
}

export const portfolioCategories: readonly PortfolioCategoryInfo[] = [
  { slug: 'signage', label: 'Signage' },
  { slug: 'large-format', label: 'Large Format' },
  { slug: 'print', label: 'Print' },
  { slug: 'laser', label: 'Laser' },
  { slug: 'awards', label: 'Awards' },
  { slug: 'stickers', label: 'Stickers' },
];

export interface PortfolioItem {
  id: string;
  /** Generic descriptive title — no invented clients or dates. */
  title: string;
  category: PortfolioCategory;
  image: string;
  alt: string;
  /** Service slug this example relates to. */
  service: string;
}

export const portfolioItems: readonly PortfolioItem[] = [
  { id: 'frame-shop-sign', title: 'Illuminated shop sign', category: 'signage', image: 'portfolio/sign-frame-shop', alt: 'Illuminated shop signage in a window', service: 'digital-sign-boards' },
  { id: 'press-rollers', title: 'Full-colour press run', category: 'print', image: 'portfolio/press-rollers', alt: 'The ink rollers of a printing press', service: 'offset-printing' },
  { id: 'screen-yellow', title: 'Screen printing — yellow ink', category: 'print', image: 'portfolio/screen-yellow', alt: 'A screen printing frame with yellow ink', service: 'screen-printing' },
  { id: 'laser-metal', title: 'Laser cutting sheet material', category: 'laser', image: 'portfolio/laser-metal', alt: 'A laser cutter working on a sheet', service: 'laser-cutting' },
  { id: 'billboard-city', title: 'Roadside billboard', category: 'large-format', image: 'portfolio/billboard-city', alt: 'A printed billboard beside a road', service: 'flex-printing' },
  { id: 'trophies-gold', title: 'Trophies and medals', category: 'awards', image: 'portfolio/trophies-gold', alt: 'Trophies and medals arranged on a wooden surface', service: 'trophies' },
  { id: 'stickers-vintage', title: 'Sticker sheets', category: 'stickers', image: 'portfolio/stickers-vintage', alt: 'A collection of assorted printed stickers', service: 'stickers' },
  { id: 'sign-hanging', title: 'Projecting shop sign', category: 'signage', image: 'portfolio/sign-hanging', alt: 'A hanging sign board outside a shop', service: 'acrylic-sign-boards' },
  { id: 'ad-building', title: 'Large building advertisement', category: 'large-format', image: 'portfolio/ad-building', alt: 'A large printed advertisement on a building', service: 'eco-solvent-printing' },
  { id: 'business-cards', title: 'Business cards', category: 'print', image: 'portfolio/business-cards', alt: 'Printed cards on a marble counter', service: '4-colour-designing-printing' },
  { id: 'engraving-grid', title: 'Engraving test grid', category: 'laser', image: 'portfolio/engraving-grid', alt: 'A wooden board with a laser engraving test grid', service: 'laser-engraving' },
  { id: 'press-row', title: 'Press hall', category: 'print', image: 'portfolio/press-row', alt: 'A row of printing presses on a production floor', service: 'offset-printing' },
  { id: 'screen-workshop', title: 'Screen printing setup', category: 'print', image: 'portfolio/screen-workshop', alt: 'Screen printing equipment in a workshop', service: 'screen-printing' },
  { id: 'laser-holographic', title: 'Laser cutting specialty material', category: 'laser', image: 'portfolio/laser-holographic', alt: 'A laser cutter working on iridescent material', service: 'laser-cutting' },
  { id: 'posters-assorted', title: 'Poster set', category: 'print', image: 'portfolio/posters-assorted', alt: 'An assortment of printed posters', service: '12x18-colour-printing' },
];

export function portfolioByCategory(category: PortfolioCategory | 'all'): readonly PortfolioItem[] {
  return category === 'all' ? portfolioItems : portfolioItems.filter((item) => item.category === category);
}
