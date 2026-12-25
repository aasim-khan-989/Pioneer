/**
 * Service catalog — the content source of truth for the website.
 *
 * BUSINESS RULE: names come verbatim from the owner. Descriptions explain what
 * each service generally is and what it is used for; they must not invent the
 * business's equipment, capacity, prices, clients or history.
 *
 * The server keeps the same list of slugs (server/src/features/services) and
 * a test guards against the two drifting apart.
 */

export type ServiceGroup = 'design-print' | 'signage' | 'laser' | 'awards' | 'large-format';

export interface ServiceGroupInfo {
  slug: ServiceGroup;
  name: string;
  blurb: string;
}

export interface Service {
  slug: string;
  /** Exactly as supplied by the owner. */
  name: string;
  /** Shorter label for compact UI such as filters and cards. */
  shortName: string;
  group: ServiceGroup;
  /** One-line value statement. */
  tagline: string;
  /** Card and listing summary, about 150 characters. */
  summary: string;
  /** Two or three paragraphs for the detail page. */
  description: string[];
  /** What the customer gains. */
  benefits: string[];
  /** Typical uses. */
  applications: string[];
  /** Search terms this page should be found for. */
  keywords: string[];
  /** Slugs of related services. */
  related: string[];
  /** Shown in the homepage featured grid. */
  featured: boolean;
  /** Base image id; files are `images/<id>-800.jpg` and `-1600.jpg`. */
  image: string;
  imageAlt: string;
}

export const serviceGroups: readonly ServiceGroupInfo[] = [
  { slug: 'design-print', name: 'Design & Print', blurb: 'Colour design and printing on paper' },
  { slug: 'signage', name: 'Signage', blurb: 'Boards and plates that get you noticed' },
  { slug: 'laser', name: 'Laser', blurb: 'Precise cutting and engraving' },
  { slug: 'awards', name: 'Awards & Mementos', blurb: 'Trophies and keepsakes made to mark the moment' },
  { slug: 'large-format', name: 'Large Format & Finishing', blurb: 'Banners, stickers and protection for print' },
];

export const services: readonly Service[] = [
  {
    slug: '4-colour-designing-printing',
    name: '4-Colour Designing & Printing',
    shortName: '4-Colour Designing & Printing',
    group: 'design-print',
    tagline: 'Full-colour design and print, handled together.',
    summary:
      'Artwork created or prepared for print and produced in full four-colour process, for a finished result that matches your design.',
    description: [
      'Four-colour process printing builds every colour in your artwork from four inks: cyan, magenta, yellow and black. It is the standard behind colourful brochures, flyers, posters, cards and packaging, and it is what makes photographs, gradients and vivid brand colours possible on paper.',
      'Pioneer Enterprises offers designing and printing as one service. Bring a finished file, a rough sketch or only an idea: we prepare the layout for print, check that colours and images will reproduce well, and then produce the job.',
      'Combining design and printing under one roof means the person preparing your artwork is working alongside the people producing it, so details are checked against the final output rather than handed between suppliers.',
    ],
    benefits: [
      'Design and print handled as a single job',
      'Artwork checked and prepared for accurate colour',
      'Suitable for photographs, gradients and brand colours',
      'One point of contact from concept to finished print',
    ],
    applications: ['Brochures and catalogues', 'Flyers and leaflets', 'Posters', 'Visiting cards and stationery', 'Product packaging and labels'],
    keywords: ['4 colour printing', 'colour designing and printing', 'digital printing service', 'brochure printing', 'flyer printing'],
    related: ['offset-printing', '12x18-colour-printing', 'screen-printing', 'lamination'],
    featured: true,
    image: 'services/4-colour-designing-printing',
    imageAlt: 'Sheets of full-colour printed artwork coming off a printing press',
  },
  {
    slug: 'digital-sign-boards',
    name: 'Digital Sign Boards',
    shortName: 'Digital Sign Boards',
    group: 'signage',
    tagline: 'Bright, eye-catching signage printed for the outdoors.',
    summary:
      'Digitally printed sign boards for shops, offices and promotions, produced in vivid colour at the size your space needs.',
    description: [
      'A digital sign board is a printed display produced on a large-format printer and mounted on a rigid backing such as a composite panel or flex face. Because the artwork is printed rather than cut by hand, detailed images, photographs and unlimited colours cost no more than simple lettering.',
      'Sign boards are often the first thing a customer notices about a business. They are used for shop fronts, office lobbies, directional signage, promotional displays and event backdrops.',
      'Share your logo and the text you need, or ask for help laying the board out. We will advise on the right size and finish for where the board will be installed.',
    ],
    benefits: [
      'Full-colour artwork at almost any size',
      'Suitable for indoor and outdoor installation',
      'Rigid, durable mounting options',
      'Design assistance available',
    ],
    applications: ['Shop front boards', 'Office and reception signs', 'Directional and safety signage', 'Promotional and event displays', 'Menu and price boards'],
    keywords: ['digital sign board', 'sign board maker', 'shop signage', 'printed signage', 'led sign board'],
    related: ['acrylic-sign-boards', 'flex-printing', 'eco-solvent-printing', 'number-plates'],
    featured: true,
    image: 'services/digital-sign-boards',
    imageAlt: 'Illuminated shop signage above a storefront at dusk',
  },
  {
    slug: 'acrylic-sign-boards',
    name: 'Acrylic Sign Boards',
    shortName: 'Acrylic Sign Boards',
    group: 'signage',
    tagline: 'A crisp, premium finish for names and logos.',
    summary:
      'Laser-cut and engraved acrylic signage with a clean, polished look — ideal for reception areas, cabins, name plates and brand displays.',
    description: [
      'Acrylic is a clear or coloured plastic sheet that takes a glossy, glass-like finish at a fraction of the weight. Cut and engraved with a laser, it produces crisp lettering and logos with smooth, flame-polished edges.',
      'Acrylic signs are popular where appearance matters: company logos behind a reception desk, cabin and desk name plates, directional signs, display stands and awards. Lettering can be cut out and mounted directly on a wall for a floating effect, or engraved and painted on the sheet.',
      'Acrylic pairs well with other materials. Tell us the look you have in mind and we will suggest a combination.',
    ],
    benefits: [
      'Precise laser-cut edges and fine engraved detail',
      'Glass-like finish without the weight or fragility',
      'Clear, coloured and frosted options',
      'Indoor and sheltered outdoor use',
    ],
    applications: ['Reception and lobby logos', 'Cabin and desk name plates', 'Directional signage', 'Display stands', 'Illuminated letter faces'],
    keywords: ['acrylic sign board', 'acrylic lettering', 'laser cut acrylic', 'reception signage', 'acrylic name plate'],
    related: ['laser-cutting', 'laser-engraving', 'digital-sign-boards', 'number-plates'],
    featured: true,
    image: 'services/acrylic-sign-boards',
    imageAlt: 'Laser-cut acrylic letters mounted as a reception sign',
  },
  {
    slug: 'laser-cutting',
    name: 'Laser Cutting',
    shortName: 'Laser Cutting',
    group: 'laser',
    tagline: 'Intricate shapes, cut exactly to your drawing.',
    summary:
      'Accurate laser cutting of sheet materials for signage, displays, models and custom parts, from simple shapes to fine detail.',
    description: [
      'A laser cutter follows a digital drawing to cut sheet material with a very narrow, focused beam. Because nothing mechanical touches the sheet, intricate shapes, sharp inside corners and repeating patterns can be cut cleanly and identically every time.',
      'It is used across signage, displays, model making, interior decoration and small-batch production. Common materials include acrylic, wood, plywood, MDF, paper, card and some plastics.',
      'Send us a drawing in a common vector format, or describe the shape you need and we will prepare the cutting file. Every job is checked for size and material before cutting.',
    ],
    benefits: [
      'High accuracy with clean, sealed edges',
      'Complex and repeating shapes cut identically',
      'No tooling cost — ideal for one-offs and small runs',
      'Works with a wide range of sheet materials',
    ],
    applications: ['Sign letters and logos', 'Display and exhibition pieces', 'Architectural models', 'Decorative panels and jaali', 'Custom parts and prototypes'],
    keywords: ['laser cutting service', 'laser cutter', 'acrylic laser cutting', 'cnc laser cutting', 'laser cut signs'],
    related: ['laser-engraving', 'acrylic-sign-boards', 'mementos', 'digital-sign-boards'],
    featured: true,
    image: 'services/laser-cutting',
    imageAlt: 'A laser cutting machine cutting a detailed shape from sheet material',
  },
  {
    slug: 'laser-engraving',
    name: 'Laser Engraving',
    shortName: 'Laser Engraving',
    group: 'laser',
    tagline: 'Permanent text, patterns and photographs on almost any surface.',
    summary:
      'Fine laser engraving for names, serial numbers, logos and photos on trophies, plates, gifts and industrial parts — permanent and precise.',
    description: [
      'Laser engraving removes a very thin layer from the surface of a material to leave a permanent mark. It can reproduce small text, fine line work, barcodes, serial numbers and even photographs, and does not wear off like printing.',
      'Engraving is used wherever a mark must last: award plates and trophies, name badges, metal labels, gift items, wooden keepsakes and identification plates on equipment.',
      'We engrave from your text or artwork. If you are unsure which material gives the effect you want, ask us for a recommendation.',
    ],
    benefits: [
      'Permanent marking that will not fade or peel',
      'Very fine detail, including small text and photographs',
      'No inks or chemicals',
      'Repeatable results for batches and serial numbering',
    ],
    applications: ['Trophy and award plates', 'Name badges and key chains', 'Industrial and asset labels', 'Personalised gifts', 'Photographs and portraits on wood or acrylic'],
    keywords: ['laser engraving service', 'laser engraving near me', 'engraved name plate', 'metal engraving', 'wood engraving'],
    related: ['laser-cutting', 'trophies', 'mementos', 'acrylic-sign-boards'],
    featured: true,
    image: 'services/laser-engraving',
    imageAlt: 'Close-up of a laser engraving a detailed design onto a surface',
  },
  {
    slug: 'trophies',
    name: 'Trophies',
    shortName: 'Trophies',
    group: 'awards',
    tagline: 'Awards worth handing over.',
    summary:
      'Custom trophies for sports days, schools, offices and events, engraved with your event name, winner and date.',
    description: [
      'A trophy marks an achievement and is often kept for years. We supply trophies in a range of styles and sizes, from classic cup shapes to modern acrylic and crystal designs, and personalise each one with engraved text.',
      'Trophies are commonly ordered for sports tournaments, school and college events, corporate awards, employee recognition and community functions.',
      'Tell us the occasion, the number of trophies and the text for each. We will help you choose a design that fits the occasion and your budget.',
    ],
    benefits: [
      'A choice of styles, sizes and materials',
      'Personalised engraving included as requested',
      'Options for single awards or complete event sets',
      'Consistent results across matching sets',
    ],
    applications: ['Sports tournaments', 'School and college events', 'Corporate awards', 'Employee recognition', 'Contests and cultural programmes'],
    keywords: ['trophy maker', 'custom trophies', 'acrylic trophy', 'sports trophies', 'engraved trophy'],
    related: ['mementos', 'laser-engraving', 'laser-cutting'],
    featured: false,
    image: 'services/trophies',
    imageAlt: 'A row of custom trophies on a shelf',
  },
  {
    slug: 'mementos',
    name: 'Mementos',
    shortName: 'Mementos',
    group: 'awards',
    tagline: 'Keepsakes for moments worth remembering.',
    summary:
      'Custom mementos and commemorative plaques for farewells, inaugurations, anniversaries and milestones, personalised with your message.',
    description: [
      'A memento is a keepsake given to mark an occasion: a farewell, a launch, an anniversary, a milestone or a token of appreciation. Unlike a trophy, it is usually designed to display a message, a photograph or a logo rather than to signal a win.',
      'Mementos may take the form of engraved plaques, acrylic or crystal shields, wooden or acrylic frames and shaped display pieces. Laser cutting and engraving allow almost any outline and lettering style.',
      'Share the message, names and date and we will lay out the design for your approval before production.',
    ],
    benefits: [
      'Fully personalised text, logos and photographs',
      'Many shapes, sizes and material combinations',
      'Suitable for single gifts or bulk orders for a full group',
      'Design proof before production',
    ],
    applications: ['Farewell and retirement gifts', 'Inauguration and launch ceremonies', 'Anniversary commemorations', 'Tokens of appreciation', 'Award and recognition plaques'],
    keywords: ['memento maker', 'commemorative plaque', 'farewell gift', 'acrylic memento', 'custom plaque'],
    related: ['trophies', 'laser-engraving', 'laser-cutting'],
    featured: false,
    image: 'services/mementos',
    imageAlt: 'An engraved commemorative plaque on a wooden base',
  },
  {
    slug: 'number-plates',
    name: 'Number Plates',
    shortName: 'Number Plates',
    group: 'signage',
    tagline: 'Clear, legible numbering for vehicles, doors and more.',
    summary:
      'Printed and engraved number plates for vehicles, homes, offices and machinery, made to the size and layout you need.',
    description: [
      'Number plates identify vehicles, buildings, rooms, machinery and storage. A well-made plate is legible from a distance, resists weather and keeps its colour.',
      'We produce number plates in several styles, including printed plates, reflective plates and engraved plates on acrylic or metal, with or without borders and logos.',
      'Let us know where the plate will be used and the numbering or text required. Where regulations apply, such as for road vehicles, the customer is responsible for supplying correctly registered details.',
    ],
    benefits: [
      'Choice of printed, reflective or engraved finishes',
      'Legible, high-contrast lettering',
      'Weather-resistant materials for outdoor use',
      'Made to your required size and layout',
    ],
    applications: ['Vehicle number plates', 'House and apartment numbers', 'Office and room numbers', 'Machinery and asset identification', 'Parking and gate plates'],
    keywords: ['number plate maker', 'number plate printing', 'house number plate', 'engraved number plate', 'vehicle number plate'],
    related: ['acrylic-sign-boards', 'laser-engraving', 'digital-sign-boards'],
    featured: false,
    image: 'services/number-plates',
    imageAlt: 'A bold printed number plate with clearly legible digits',
  },
  {
    slug: '12x18-colour-printing',
    name: '12 × 18 Colour Printing',
    shortName: '12 × 18 Colour Printing',
    group: 'design-print',
    tagline: 'Big, bold colour on a standard 12 × 18 sheet.',
    summary:
      'Full-colour printing on 12 × 18 inch sheets — a popular format for posters, menus, notices and promotional material.',
    description: [
      'Twelve by eighteen inches is a standard sheet size that is large enough for a poster or a folded leaflet, yet economical enough to print in quantity. It is one of the most widely used formats for promotional printing.',
      'The sheet can be printed on one or both sides and used flat as a poster or notice, folded into a leaflet, or trimmed into smaller items.',
      'Send your print-ready file or ask us to design the layout. We will confirm the paper and finish options available for your quantity.',
    ],
    benefits: [
      'A versatile standard size for many uses',
      'Full colour on one or both sides',
      'Economical for both small and large quantities',
      'Can be folded or trimmed into smaller formats',
    ],
    applications: ['Posters and notices', 'Menus and rate cards', 'Campaign and promotional leaflets', 'Event announcements', 'Counter and wall displays'],
    keywords: ['12x18 printing', '12 x 18 colour printing', 'poster printing', 'colour poster print', 'digital poster printing'],
    related: ['4-colour-designing-printing', 'offset-printing', 'lamination', 'screen-printing'],
    featured: false,
    image: 'services/12x18-colour-printing',
    imageAlt: 'A stack of full-colour posters printed on large sheets',
  },
  {
    slug: 'offset-printing',
    name: 'Offset Printing',
    shortName: 'Offset Printing',
    group: 'design-print',
    tagline: 'Sharp, consistent quality for larger print runs.',
    summary:
      'Traditional offset printing for brochures, boxes, labels and stationery, where consistent colour and larger quantities matter.',
    description: [
      'Offset printing transfers ink from metal plates onto a rubber blanket and then onto paper. It produces sharp, consistent images and accurate colour, and its cost per sheet falls as the quantity rises, which makes it the preferred method for larger print runs.',
      'It is well suited to brochures, catalogues, cartons and boxes, labels, letterheads and other items produced in volume.',
      'For smaller quantities, digital printing is often more economical. We will recommend the right method for your job and quantity.',
    ],
    benefits: [
      'Consistent, accurate colour across the whole run',
      'Economical for medium and large quantities',
      'Works with a wide choice of papers and boards',
      'Sharp text and fine image detail',
    ],
    applications: ['Brochures and catalogues', 'Cartons and packaging', 'Labels and stickers in volume', 'Letterheads and stationery', 'Books and booklets'],
    keywords: ['offset printing', 'offset printing press', 'brochure printing', 'packaging printing', 'commercial offset printer'],
    related: ['4-colour-designing-printing', 'screen-printing', '12x18-colour-printing', 'lamination'],
    featured: true,
    image: 'services/offset-printing',
    imageAlt: 'An offset printing press producing a long run of printed sheets',
  },
  {
    slug: 'screen-printing',
    name: 'Screen Printing',
    shortName: 'Screen Printing',
    group: 'design-print',
    tagline: 'Thick, vibrant ink that stands out and lasts.',
    summary:
      'Screen printing for banners, posters, textiles, stickers and industrial markings, giving a bold layer of ink digital printing cannot match.',
    description: [
      'Screen printing presses ink through a fine mesh stencil onto the surface below. Because a relatively thick layer of ink is deposited, colours are dense and opaque, and the print stands up well to handling and weather.',
      'It works on surfaces other print methods struggle with, including textiles, vinyl, glass, metal, wood and some plastics. It is a common choice for banners, posters, stickers, labels and industrial markings.',
      'Each colour in the design needs its own screen, so screen printing suits designs with a limited number of colours, printed in quantity.',
    ],
    benefits: [
      'Dense, opaque colours with strong coverage',
      'Durable print that resists fading and wear',
      'Prints on paper, vinyl, fabric, glass, metal and more',
      'Cost-effective for repeated quantities',
    ],
    applications: ['Banners and posters', 'Textiles and garments', 'Stickers and labels', 'Industrial and safety markings', 'Glass and metal decoration'],
    keywords: ['screen printing', 'silk screen printing', 'screen printing service', 'banner screen printing', 'industrial screen printing'],
    related: ['offset-printing', 'stickers', 'flex-printing', '4-colour-designing-printing'],
    featured: false,
    image: 'services/screen-printing',
    imageAlt: 'A squeegee pulling bright ink across a screen printing frame',
  },
  {
    slug: 'stickers',
    name: 'Stickers',
    shortName: 'Stickers',
    group: 'large-format',
    tagline: 'Branding that sticks around.',
    summary:
      'Custom stickers and labels in any shape — die-cut vinyl, sheet labels, product labels and decals, printed in full colour.',
    description: [
      'Stickers put a name, a logo or information onto almost any surface. They are used for product packaging, branding, safety notices, window displays and equipment labelling.',
      'Options include die-cut vinyl stickers cut to the outline of your design, labels supplied on sheets or rolls, clear stickers, and larger decals for vehicles and glass.',
      'Tell us the size, quantity and where the sticker will be applied. We will recommend a material and finish suited to indoor or outdoor use.',
    ],
    benefits: [
      'Any shape, cut precisely to your design',
      'Full-colour printing including photographs',
      'Indoor and weatherproof outdoor materials',
      'Options from single decals to bulk label rolls',
    ],
    applications: ['Product labels and packaging seals', 'Brand and logo stickers', 'Vehicle and window decals', 'Safety and instruction labels', 'Laptop and giveaway stickers'],
    keywords: ['sticker printing', 'custom stickers', 'vinyl stickers', 'die cut stickers', 'label printing'],
    related: ['eco-solvent-printing', 'screen-printing', 'lamination', '4-colour-designing-printing'],
    featured: false,
    image: 'services/stickers',
    imageAlt: 'A sheet of colourful die-cut stickers in assorted shapes',
  },
  {
    slug: 'lamination',
    name: 'Lamination',
    shortName: 'Lamination',
    group: 'large-format',
    tagline: 'A protective finish that keeps print looking new.',
    summary:
      'Lamination for documents, posters, menus, signage and stickers — a clear layer that protects against moisture, fading and daily handling.',
    description: [
      'Lamination bonds a thin, clear plastic film over printed material. It protects the print from moisture, fingerprints, scratches and fading, and gives a smoother, more substantial feel.',
      'It is commonly used for menus, posters, ID cards, certificates, price lists, signage and anything that will be handled often or used outdoors.',
      'Choose a glossy film for richer colour, a matte film to reduce glare and hide fingerprints, or a textured film for a distinctive feel.',
    ],
    benefits: [
      'Protects against water, scratches and fading',
      'Extends the life of frequently handled print',
      'Gloss, matte and textured finishes',
      'Works on items from ID-card size up to large posters',
    ],
    applications: ['Restaurant menus', 'Posters and notices', 'ID cards and certificates', 'Price lists and display cards', 'Outdoor signage'],
    keywords: ['lamination service', 'document lamination', 'poster lamination', 'pouch lamination', 'matte lamination'],
    related: ['4-colour-designing-printing', '12x18-colour-printing', 'stickers', 'offset-printing'],
    featured: false,
    image: 'services/lamination',
    imageAlt: 'A laminated sheet with a smooth glossy protective finish',
  },
  {
    slug: 'eco-solvent-printing',
    name: 'Eco-Solvent Printing',
    shortName: 'Eco-Solvent Printing',
    group: 'large-format',
    tagline: 'Outdoor-durable wide-format print with low odour.',
    summary:
      'Eco-solvent wide-format printing for outdoor signage, vehicle graphics and wallpaper-like prints, with rich colour and low odour.',
    description: [
      'Eco-solvent printing uses inks suspended in milder solvents than traditional solvent inks. The result is outdoor-durable, water-resistant print with far less odour, so it can even be used for indoor graphics and wall décor.',
      'The prints have a wide colour range and adhere well to vinyl, banner material, coated papers and many uncoated media.',
      'It is the usual choice for signage, vehicle graphics, window graphics, posters and wall murals that need to look good and last.',
    ],
    benefits: [
      'Water-resistant prints suited to outdoor use',
      'Low odour — suitable for indoor graphics too',
      'Wide colour range with smooth gradients',
      'Prints on vinyl, banner media, paper and more',
    ],
    applications: ['Outdoor signage', 'Vehicle graphics', 'Wall murals and interior décor', 'Window graphics', 'Posters and display panels'],
    keywords: ['eco solvent printing', 'eco solvent printer', 'wide format printing', 'vehicle graphics printing', 'outdoor signage printing'],
    related: ['solvent-printing', 'flex-printing', 'stickers', 'digital-sign-boards'],
    featured: false,
    image: 'services/eco-solvent-printing',
    imageAlt: 'A wide-format eco-solvent printer producing a vivid outdoor print',
  },
  {
    slug: 'solvent-printing',
    name: 'Solvent Printing',
    shortName: 'Solvent Printing',
    group: 'large-format',
    tagline: 'Heavy-duty large-format print built for the elements.',
    summary:
      'Solvent large-format printing for banners, hoardings and outdoor advertising — tough, vivid prints made to withstand sun and rain.',
    description: [
      'Solvent printing uses durable pigment inks that bond into the surface of the media. The prints are water-resistant and hold their colour in sunlight without an extra coating, which makes the process a staple of outdoor advertising.',
      'It is used for large banners, roadside hoardings, bus and auto graphics, event backdrops and building wraps.',
      'Because solvent inks are hard-wearing, the prints suit long-term outdoor exposure where cost per square foot matters.',
    ],
    benefits: [
      'Water-resistant without lamination',
      'Holds colour in direct sunlight',
      'Economical for very large areas',
      'Adheres to a wide range of banner and vinyl media',
    ],
    applications: ['Flex banners and hoardings', 'Bus and auto graphics', 'Event backdrops', 'Building wraps', 'Construction site branding'],
    keywords: ['solvent printing', 'solvent printing service', 'hoarding printing', 'outdoor banner printing', 'large format solvent printing'],
    related: ['flex-printing', 'eco-solvent-printing', 'screen-printing', 'digital-sign-boards'],
    featured: false,
    image: 'services/solvent-printing',
    imageAlt: 'A large-format solvent printer feeding out a wide outdoor banner',
  },
  {
    slug: 'flex-printing',
    name: 'Flex Printing and Banner Printing',
    shortName: 'Flex Printing',
    group: 'large-format',
    tagline: 'Big messages, printed fast and built for the outdoors.',
    summary:
      'Flex banners for shops, events, sales and hoardings — printed in full colour at almost any size, with eyelets and finishing ready to install.',
    description: [
      'Flex is a flexible, coated fabric widely used for banners and hoardings because it is inexpensive, light, strong and easy to install. Printed in full colour, it carries photographs, bold lettering and brand colours equally well.',
      'Flex banners are the workhorse of local advertising: shop boards, sale announcements, event backdrops, birthday and function banners, site hoardings and roadside advertising.',
      'We can add eyelets, rod pockets, rope or heat-welded joins depending on how the banner will be fixed. Tell us the size and where it will be installed and we will advise the best finishing.',
    ],
    benefits: [
      'Full-colour printing at almost any size',
      'Lightweight, strong and easy to install',
      'Economical for large areas and repeated orders',
      'Eyelets, pockets and joins finished to suit the site',
    ],
    applications: ['Shop and showroom boards', 'Sale and offer banners', 'Event and function backdrops', 'Roadside hoardings', 'Construction and site signage'],
    keywords: ['flex printing', 'banner printing', 'flex banner', 'banner maker', 'hoarding printing', 'outdoor banner'],
    related: ['solvent-printing', 'eco-solvent-printing', 'digital-sign-boards', 'screen-printing'],
    featured: true,
    image: 'services/flex-printing',
    imageAlt: 'A large flex banner being printed on a wide-format printing machine',
  },
];

const bySlug = new Map(services.map((service) => [service.slug, service]));

/** Looks a service up by slug. */
export function getService(slug: string | undefined): Service | undefined {
  return slug ? bySlug.get(slug) : undefined;
}

/** All service slugs, in catalog order. */
export const serviceSlugs: readonly string[] = services.map((service) => service.slug);

/** Services belonging to a group, in catalog order. */
export function servicesInGroup(group: ServiceGroup): Service[] {
  return services.filter((service) => service.group === group);
}

/** Services marked for the homepage. */
export const featuredServices: readonly Service[] = services.filter((service) => service.featured);

/** Resolves related-service slugs to services, skipping unknown slugs. */
export function relatedServices(service: Service, limit = 4): Service[] {
  return service.related.map((slug) => bySlug.get(slug)).filter((s): s is Service => Boolean(s)).slice(0, limit);
}

/** Grouped lookup for a given service. */
export function groupOf(service: Service): ServiceGroupInfo {
  const group = serviceGroups.find((g) => g.slug === service.group);
  if (!group) throw new Error(`Unknown service group for ${service.slug}`);
  return group;
}

/**
 * Builds the SEO title for a service page. The optional place name comes from
 * site config and is only used once the owner confirms it.
 */
export function serviceTitle(service: Service, place = ''): string {
  return place ? `${service.name} in ${place}` : `${service.name} Service`;
}
