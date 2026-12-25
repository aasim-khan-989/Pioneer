/**
 * Every photograph on the site is a licensed stock photo used as an
 * illustrative example, not a photograph of Pioneer Enterprises own work.
 * The owner will replace these with real work photographs over time.
 * Each photo is also recorded in docs/IMAGE-CREDITS.md.
 *
 * An id maps to /assets/images/<id>-800.jpg and /assets/images/<id>-1600.jpg.
 */
export interface ImageCredit {
  /** Image id, for example "services/laser-cutting". */
  id: string;
  alt: string;
  author: string;
  /** Photographer profile page. */
  authorUrl: string;
  /** Page the photo is published on. */
  photoUrl: string;
  license: 'Unsplash License';
}

export const imageCredits: readonly ImageCredit[] = [
  {
    id: "hero/press-banner",
    alt: "A large-format printer feeding a long printed banner",
    author: "Geri Sakti",
    authorUrl: "https://unsplash.com/@msgr",
    photoUrl: "https://unsplash.com/photos/CYrYxz-uvE4",
    license: "Unsplash License",
  },
  {
    id: "services/4-colour-designing-printing",
    alt: "Sheet fed through a commercial printing machine",
    author: "Bank Phrom",
    authorUrl: "https://unsplash.com/@bank_phrom",
    photoUrl: "https://unsplash.com/photos/Tzm3Oyu_6sk",
    license: "Unsplash License",
  },
  {
    id: "services/digital-sign-boards",
    alt: "A shop front with printed advertising signage",
    author: "- Kenny",
    authorUrl: "https://unsplash.com/@kennyzhang29",
    photoUrl: "https://unsplash.com/photos/ugxsMOSnlp4",
    license: "Unsplash License",
  },
  {
    id: "services/acrylic-sign-boards",
    alt: "A glossy sign panel mounted on a glass wall",
    author: "Paolo Gregotti",
    authorUrl: "https://unsplash.com/@paolo_gregotti",
    photoUrl: "https://unsplash.com/photos/DYOB-p_Jwog",
    license: "Unsplash License",
  },
  {
    id: "services/laser-cutting",
    alt: "A laser cutter cutting a precise path through sheet material",
    author: "Zoshua Colah",
    authorUrl: "https://unsplash.com/@zoshuacolah",
    photoUrl: "https://unsplash.com/photos/x0Q7F6h-dXk",
    license: "Unsplash License",
  },
  {
    id: "services/laser-engraving",
    alt: "A laser engraver burning a design into a wooden block",
    author: "seojin lim",
    authorUrl: "https://unsplash.com/@limseojin",
    photoUrl: "https://unsplash.com/photos/elzG-eRItgQ",
    license: "Unsplash License",
  },
  {
    id: "services/trophies",
    alt: "A collection of trophies displayed on lit shelves",
    author: "breizhography",
    authorUrl: "https://unsplash.com/@breizhography",
    photoUrl: "https://unsplash.com/photos/X7XmBss_KSM",
    license: "Unsplash License",
  },
  {
    id: "services/mementos",
    alt: "Engraved wooden award pieces on a table",
    author: "Bruno Ngarukiye",
    authorUrl: "https://unsplash.com/@itsbrunoagain",
    photoUrl: "https://unsplash.com/photos/1M5TbuRlG6A",
    license: "Unsplash License",
  },
  {
    id: "services/number-plates",
    alt: "A collection of printed number plates",
    author: "Semyon Borisov",
    authorUrl: "https://unsplash.com/@devsnice",
    photoUrl: "https://unsplash.com/photos/Kng5Nrbi3UM",
    license: "Unsplash License",
  },
  {
    id: "services/12x18-colour-printing",
    alt: "Full-colour posters on a brick wall",
    author: "Alexander Grigoryev",
    authorUrl: "https://unsplash.com/@alex__grig",
    photoUrl: "https://unsplash.com/photos/HPcU-8xdbs8",
    license: "Unsplash License",
  },
  {
    id: "services/offset-printing",
    alt: "Sheets of coloured paper running through a printing press",
    author: "tech domiadol",
    authorUrl: "https://unsplash.com/@doommi",
    photoUrl: "https://unsplash.com/photos/GLMl9mxJ9R8",
    license: "Unsplash License",
  },
  {
    id: "services/screen-printing",
    alt: "Screen printing with ink being pulled across a stencil",
    author: "Anthony Roberts",
    authorUrl: "https://unsplash.com/@arcreates",
    photoUrl: "https://unsplash.com/photos/adDExqFJC0M",
    license: "Unsplash License",
  },
  {
    id: "services/stickers",
    alt: "An assortment of colourful printed stickers",
    author: "Darya Tryfanava",
    authorUrl: "https://unsplash.com/@darya_tryfanava",
    photoUrl: "https://unsplash.com/photos/9Z_VwmBVYNY",
    license: "Unsplash License",
  },
  {
    id: "services/eco-solvent-printing",
    alt: "A large-format printer with printed artwork",
    author: "Thingsneverchange",
    authorUrl: "https://unsplash.com/@thingsneverchange",
    photoUrl: "https://unsplash.com/photos/k1WVgtr2zDA",
    license: "Unsplash License",
  },
  {
    id: "services/solvent-printing",
    alt: "A wide-format printing machine in a production room",
    author: "Fancy Walls | Premium Wallpaper Printed On Demand",
    authorUrl: "https://unsplash.com/@fancywalls",
    photoUrl: "https://unsplash.com/photos/y5ikqY1_gLo",
    license: "Unsplash License",
  },
  {
    id: "services/flex-printing",
    alt: "A large blank outdoor banner panel ready for printing",
    author: "Kate Trysh",
    authorUrl: "https://unsplash.com/@katetrysh",
    photoUrl: "https://unsplash.com/photos/Dnkr_lmdKi8",
    license: "Unsplash License",
  },
  {
    id: "about/design-desk",
    alt: "A designer's desk with colour samples and tools",
    author: "Andy Brown",
    authorUrl: "https://unsplash.com/@basallt",
    photoUrl: "https://unsplash.com/photos/8dgFq8Vbelo",
    license: "Unsplash License",
  },
  {
    id: "about/colour-swatch",
    alt: "A colour swatch book opened to a page of swatches",
    author: "Mourizal Zativa",
    authorUrl: "https://unsplash.com/@mourimoto",
    photoUrl: "https://unsplash.com/photos/7RQsi6bxJT4",
    license: "Unsplash License",
  },
  {
    id: "about/paper-shelves",
    alt: "Shelves stacked with coloured paper",
    author: "JACQUELINE BRANDWAYN",
    authorUrl: "https://unsplash.com/@lajaxx",
    photoUrl: "https://unsplash.com/photos/9bE9LGQvTDc",
    license: "Unsplash License",
  },
  {
    id: "portfolio/sign-frame-shop",
    alt: "Illuminated shop signage in a window",
    author: "Will H McMahan",
    authorUrl: "https://unsplash.com/@whmii",
    photoUrl: "https://unsplash.com/photos/KHQO4OYaJd0",
    license: "Unsplash License",
  },
  {
    id: "portfolio/sign-hanging",
    alt: "A hanging sign board outside a shop",
    author: "Remy Gieling",
    authorUrl: "https://unsplash.com/@gieling",
    photoUrl: "https://unsplash.com/photos/k8lhcTac0vg",
    license: "Unsplash License",
  },
  {
    id: "portfolio/billboard-city",
    alt: "A printed billboard beside a road",
    author: "Ashes Sitoula",
    authorUrl: "https://unsplash.com/@awesome",
    photoUrl: "https://unsplash.com/photos/bUmvJuhrjTg",
    license: "Unsplash License",
  },
  {
    id: "portfolio/ad-building",
    alt: "A large printed advertisement on a building",
    author: "XT7 Core",
    authorUrl: "https://unsplash.com/@xt7core",
    photoUrl: "https://unsplash.com/photos/AKVrEEVbuZE",
    license: "Unsplash License",
  },
  {
    id: "portfolio/press-rollers",
    alt: "The ink rollers of a printing press",
    author: "Aleksandr Galichkin",
    authorUrl: "https://unsplash.com/@axga",
    photoUrl: "https://unsplash.com/photos/QRykXu51r_0",
    license: "Unsplash License",
  },
  {
    id: "portfolio/press-row",
    alt: "A row of printing presses on a production floor",
    author: "Anastasia Samborskaya",
    authorUrl: "https://unsplash.com/@nespodruchno",
    photoUrl: "https://unsplash.com/photos/SpHEGtU7L14",
    license: "Unsplash License",
  },
  {
    id: "portfolio/screen-yellow",
    alt: "A screen printing frame with yellow ink",
    author: "Anthony Roberts",
    authorUrl: "https://unsplash.com/@arcreates",
    photoUrl: "https://unsplash.com/photos/6H2Ti474w_w",
    license: "Unsplash License",
  },
  {
    id: "portfolio/screen-workshop",
    alt: "Screen printing equipment in a workshop",
    author: "Anthony Roberts",
    authorUrl: "https://unsplash.com/@arcreates",
    photoUrl: "https://unsplash.com/photos/mwzpm3uNOlI",
    license: "Unsplash License",
  },
  {
    id: "portfolio/laser-metal",
    alt: "A laser cutter working on a sheet",
    author: "Zoshua Colah",
    authorUrl: "https://unsplash.com/@zoshuacolah",
    photoUrl: "https://unsplash.com/photos/4enstJBOGww",
    license: "Unsplash License",
  },
  {
    id: "portfolio/laser-holographic",
    alt: "A laser cutter working on iridescent material",
    author: "Zoshua Colah",
    authorUrl: "https://unsplash.com/@zoshuacolah",
    photoUrl: "https://unsplash.com/photos/9dXGUQbtGoM",
    license: "Unsplash License",
  },
  {
    id: "portfolio/trophies-gold",
    alt: "Trophies and medals arranged on a wooden surface",
    author: "Mick Haupt",
    authorUrl: "https://unsplash.com/@rocinante_11",
    photoUrl: "https://unsplash.com/photos/fH427iAYeB8",
    license: "Unsplash License",
  },
  {
    id: "portfolio/stickers-vintage",
    alt: "A collection of assorted printed stickers",
    author: "Jon Tyson",
    authorUrl: "https://unsplash.com/@jontyson",
    photoUrl: "https://unsplash.com/photos/rW854PQU3ts",
    license: "Unsplash License",
  },
  {
    id: "portfolio/business-cards",
    alt: "Printed cards on a marble counter",
    author: "Julian Tong",
    authorUrl: "https://unsplash.com/@juliantong",
    photoUrl: "https://unsplash.com/photos/6nEQKmu0tFo",
    license: "Unsplash License",
  },
  {
    id: "portfolio/engraving-grid",
    alt: "A wooden board with a laser engraving test grid",
    author: "seojin lim",
    authorUrl: "https://unsplash.com/@limseojin",
    photoUrl: "https://unsplash.com/photos/SJfyn0cSnhs",
    license: "Unsplash License",
  },
  {
    id: "portfolio/posters-assorted",
    alt: "An assortment of printed posters",
    author: "Jonne",
    authorUrl: "https://unsplash.com/@jiihu",
    photoUrl: "https://unsplash.com/photos/8vhDazScX1k",
    license: "Unsplash License",
  },
];

/** Looks up the credit for an image id. */
export function getImageCredit(id: string): ImageCredit | undefined {
  return imageCredits.find((credit) => credit.id === id);
}
