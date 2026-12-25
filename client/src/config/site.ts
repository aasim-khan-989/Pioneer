/**
 * Site-wide settings.
 *
 * BUSINESS RULE — only the owner supplies business facts. Every value below is
 * either something the owner has confirmed, or empty on purpose because it has
 * not been confirmed yet. Leave unknown values empty: the interface checks for
 * empty values and simply hides the matching detail.
 *
 * Empty on purpose (waiting on the owner):
 *   - phone.e164        full international dialling format, e.g. "+91XXXXXXXXXX"
 *   - whatsapp          turned on only after the owner confirms the number format
 *   - address / city / serviceArea / hours
 */
export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  /** Canonical production origin, without a trailing slash. */
  url: string;
  phone: {
    /** Rendered exactly as the owner wrote it. */
    display: string;
    /** Digits only, used for tel: links. */
    digits: string;
    /** Confirmed international format, e.g. "+91XXXXXXXXXX". Empty until the owner confirms. */
    e164: string;
  };
  email: {
    primary: string;
    alternate: string;
  };
  /** Goods and Services Tax identification number. */
  gstin: string;
  whatsapp: {
    enabled: boolean;
    /** Digits only, in international format without "+" or spaces. */
    number: string;
  };
  /** Values below are unconfirmed. Leave empty to hide them from the interface. */
  address: string;
  city: string;
  serviceArea: string;
  hours: string;
  /** Set to false once the owner's own project photographs replace the illustrative photos. */
  portfolioIsIllustrative: boolean;
}

function readSiteUrl(): string {
  // import.meta.env is undefined when this module is imported outside Vite
  // (for example from vite.config.ts itself), so guard the access.
  const env = import.meta.env as { VITE_SITE_URL?: string } | undefined;
  const fromEnv = env?.VITE_SITE_URL?.trim();
  return (fromEnv || 'https://pioneerent.in').replace(/\/+$/, '');
}

export const site: SiteConfig = {
  name: 'Pioneer Enterprises',
  shortName: 'Pioneer',
  tagline: 'Total Digital & Printing Solution',
  description:
    'From creative design to premium printing, signage and custom fabrication — bringing your ideas to life.',
  url: readSiteUrl(),

  // Shown exactly as provided by the owner.
  phone: {
    display: '398 231 50 727',
    digits: '39823150727',
    e164: '',
  },

  email: {
    primary: 'pioneerent123@gmail.com',
    alternate: 'akpioneer727@gmail.com',
  },

  gstin: '27AKVPK6457A1ZU',

  // Keep disabled until the owner confirms the WhatsApp number format.
  whatsapp: {
    enabled: false,
    number: '',
  },

  address: '',
  city: '',
  serviceArea: '',
  hours: '',

  portfolioIsIllustrative: true,
};

export const SITE_URL = site.url;

/** Builds a canonical URL for a site path. */
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${site.url}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Links to the primary mailto address with an optional subject. */
export function mailto(subject?: string): string {
  const params = subject ? `?subject=${encodeURIComponent(subject)}` : '';
  return `mailto:${site.email.primary}${params}`;
}

/** tel: link. Prefers the confirmed international format when the owner has supplied it. */
export function telHref(): string {
  return site.phone.e164 ? `tel:${site.phone.e164}` : `tel:${site.phone.digits}`;
}

/** Route definitions. `path` doubles as the sitemap entry. */
export interface RouteDefinition {
  path: string;
  label: string;
}

/** Static public routes. Service pages are generated from the services catalog. */
export const ROUTES: RouteDefinition[] = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/work', label: 'Our Work' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
  { path: '/privacy', label: 'Privacy' },
];
