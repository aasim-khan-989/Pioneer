/**
 * GENERATED FILE — do not edit by hand.
 * Regenerate with: node tmp/gen-server-catalog.mjs
 * Source of truth: client/src/data/services.ts
 */

export interface CatalogService {
  slug: string;
  name: string;
  summary: string;
  image: string;
}

export const catalogServices: CatalogService[] = [
  {
    "slug": "4-colour-designing-printing",
    "name": "4-Colour Designing & Printing",
    "summary": "Artwork created or prepared for print and produced in full four-colour process, for a finished result that matches your design.",
    "image": "services/4-colour-designing-printing"
  },
  {
    "slug": "digital-sign-boards",
    "name": "Digital Sign Boards",
    "summary": "Digitally printed sign boards for shops, offices and promotions, produced in vivid colour at the size your space needs.",
    "image": "services/digital-sign-boards"
  },
  {
    "slug": "acrylic-sign-boards",
    "name": "Acrylic Sign Boards",
    "summary": "Laser-cut and engraved acrylic signage with a clean, polished look — ideal for reception areas, cabins, name plates and brand displays.",
    "image": "services/acrylic-sign-boards"
  },
  {
    "slug": "laser-cutting",
    "name": "Laser Cutting",
    "summary": "Accurate laser cutting of sheet materials for signage, displays, models and custom parts, from simple shapes to fine detail.",
    "image": "services/laser-cutting"
  },
  {
    "slug": "laser-engraving",
    "name": "Laser Engraving",
    "summary": "Fine laser engraving for names, serial numbers, logos and photos on trophies, plates, gifts and industrial parts — permanent and precise.",
    "image": "services/laser-engraving"
  },
  {
    "slug": "trophies",
    "name": "Trophies",
    "summary": "Custom trophies for sports days, schools, offices and events, engraved with your event name, winner and date.",
    "image": "services/trophies"
  },
  {
    "slug": "mementos",
    "name": "Mementos",
    "summary": "Custom mementos and commemorative plaques for farewells, inaugurations, anniversaries and milestones, personalised with your message.",
    "image": "services/mementos"
  },
  {
    "slug": "number-plates",
    "name": "Number Plates",
    "summary": "Printed and engraved number plates for vehicles, homes, offices and machinery, made to the size and layout you need.",
    "image": "services/number-plates"
  },
  {
    "slug": "12x18-colour-printing",
    "name": "12 × 18 Colour Printing",
    "summary": "Full-colour printing on 12 × 18 inch sheets — a popular format for posters, menus, notices and promotional material.",
    "image": "services/12x18-colour-printing"
  },
  {
    "slug": "offset-printing",
    "name": "Offset Printing",
    "summary": "Traditional offset printing for brochures, boxes, labels and stationery, where consistent colour and larger quantities matter.",
    "image": "services/offset-printing"
  },
  {
    "slug": "screen-printing",
    "name": "Screen Printing",
    "summary": "Screen printing for banners, posters, textiles, stickers and industrial markings, giving a bold layer of ink digital printing cannot match.",
    "image": "services/screen-printing"
  },
  {
    "slug": "stickers",
    "name": "Stickers",
    "summary": "Custom stickers and labels in any shape — die-cut vinyl, sheet labels, product labels and decals, printed in full colour.",
    "image": "services/stickers"
  },
  {
    "slug": "lamination",
    "name": "Lamination",
    "summary": "Lamination for documents, posters, menus, signage and stickers — a clear layer that protects against moisture, fading and daily handling.",
    "image": "services/lamination"
  },
  {
    "slug": "eco-solvent-printing",
    "name": "Eco-Solvent Printing",
    "summary": "Eco-solvent wide-format printing for outdoor signage, vehicle graphics and wallpaper-like prints, with rich colour and low odour.",
    "image": "services/eco-solvent-printing"
  },
  {
    "slug": "solvent-printing",
    "name": "Solvent Printing",
    "summary": "Solvent large-format printing for banners, hoardings and outdoor advertising — tough, vivid prints made to withstand sun and rain.",
    "image": "services/solvent-printing"
  },
  {
    "slug": "flex-printing",
    "name": "Flex Printing and Banner Printing",
    "summary": "Flex banners for shops, events, sales and hoardings — printed in full colour at almost any size, with eyelets and finishing ready to install.",
    "image": "services/flex-printing"
  }
];

export const catalogSlugs: readonly string[] = catalogServices.map((s) => s.slug);

export function isCatalogSlug(slug: string): boolean {
  return slug === 'general' || catalogSlugs.includes(slug);
}
