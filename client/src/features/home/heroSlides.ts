export interface HeroSlide {
  id: string;
  label: string;
  image: string;
  alt: string;
  serviceSlug: string;
}

/** All 16 studio services featured in the opening hero carousel. */
export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: '01-wide-format',
    label: '01 Wide Format',
    image: 'hero/press-banner',
    alt: 'A large-format printer feeding a long printed banner',
    serviceSlug: 'flex-printing',
  },
  {
    id: '02-laser-cutting',
    label: '02 Laser Cutting',
    image: 'services/laser-cutting',
    alt: 'A laser cutting machine cutting a detailed shape from sheet material',
    serviceSlug: 'laser-cutting',
  },
  {
    id: '03-acrylic-signs',
    label: '03 Acrylic Signs',
    image: 'services/acrylic-sign-boards',
    alt: 'Laser-cut acrylic letters mounted as a reception sign',
    serviceSlug: 'acrylic-sign-boards',
  },
  {
    id: '04-awards',
    label: '04 Awards',
    image: 'portfolio/trophies-gold',
    alt: 'Trophies and medals arranged on a wooden surface',
    serviceSlug: 'trophies',
  },
  {
    id: '05-offset-printing',
    label: '05 Offset Printing',
    image: 'services/offset-printing',
    alt: 'An offset printing press producing a long run of printed sheets',
    serviceSlug: 'offset-printing',
  },
  {
    id: '06-screen-printing',
    label: '06 Screen Printing',
    image: 'services/screen-printing',
    alt: 'A squeegee pulling bright ink across a screen printing frame',
    serviceSlug: 'screen-printing',
  },
  {
    id: '07-digital-sign-boards',
    label: '07 Digital Sign Boards',
    image: 'services/digital-sign-boards',
    alt: 'Illuminated shop signage above a storefront at dusk',
    serviceSlug: 'digital-sign-boards',
  },
  {
    id: '08-flex-printing',
    label: '08 Flex Printing',
    image: 'services/flex-printing',
    alt: 'A large flex banner being printed on a wide-format printing machine',
    serviceSlug: 'flex-printing',
  },
  {
    id: '09-stickers',
    label: '09 Stickers',
    image: 'services/stickers',
    alt: 'A sheet of colourful die-cut stickers in assorted shapes',
    serviceSlug: 'stickers',
  },
  {
    id: '10-eco-solvent',
    label: '10 Eco-Solvent Printing',
    image: 'services/eco-solvent-printing',
    alt: 'A wide-format eco-solvent printer producing a vivid outdoor print',
    serviceSlug: 'eco-solvent-printing',
  },
  {
    id: '11-solvent-printing',
    label: '11 Solvent Printing',
    image: 'services/solvent-printing',
    alt: 'A large-format solvent printer feeding out a wide outdoor banner',
    serviceSlug: 'solvent-printing',
  },
  {
    id: '12-large-format',
    label: '12 Large Format & Finishing',
    image: 'portfolio/ad-building',
    alt: 'A large printed advertisement on a building',
    serviceSlug: 'large-format',
  },
  {
    id: '13-laser-engraving',
    label: '13 Laser Engraving',
    image: 'services/laser-engraving',
    alt: 'Close-up of a laser engraving a detailed design onto a surface',
    serviceSlug: 'laser-engraving',
  },
  {
    id: '14-trophies',
    label: '14 Mementos',
    image: 'services/mementos',
    alt: 'An engraved commemorative plaque on a wooden base',
    serviceSlug: 'mementos',
  },
  {
    id: '15-number-plates',
    label: '15 Number Plates',
    image: 'services/number-plates',
    alt: 'A bold printed number plate with clearly legible digits',
    serviceSlug: 'number-plates',
  },
  {
    id: '16-12x18-printing',
    label: '16 12x18 Colour Printing',
    image: 'services/12x18-colour-printing',
    alt: 'A stack of full-colour posters printed on large sheets',
    serviceSlug: '12x18-colour-printing',
  },
];
