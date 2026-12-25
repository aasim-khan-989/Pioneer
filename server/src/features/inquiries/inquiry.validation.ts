import { GENERAL_INQUIRY_SLUG, INQUIRY_STATUSES, type ContactMethod, type InquiryInput, type InquiryStatus } from '../../shared/api-types.js';
import { catalogSlugs, isCatalogSlug } from './catalog.js';

/** Mirrors client/src/lib/validation.ts (INQUIRY_RULES) — keep in sync. */
export const INQUIRY_RULES = {
  name: { min: 2, max: 80 },
  phone: { minDigits: 8, maxDigits: 15 },
  email: { max: 120 },
  quantity: { max: 60 },
  description: { min: 10, max: 2000 },
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?\d{8,15}$/;
const CONTACT_METHODS: readonly ContactMethod[] = ['phone', 'whatsapp', 'email'];
const SLUG_RE = /^[a-z0-9-]{1,64}$/;

export function normalizePhone(value: string): string {
  return value.replace(/[\s().-]/g, '');
}

export type FieldErrors = Partial<Record<keyof InquiryInput, string>>;

export interface ValidatedInquiry {
  name: string;
  phone: string;
  email: string | null;
  service: string;
  quantity: string | null;
  description: string;
  contactMethod: ContactMethod;
  sourcePage: string | null;
}

export function validateInquiry(input: unknown): { data: ValidatedInquiry } | { errors: FieldErrors } {
  const errors: FieldErrors = {};
  const raw = (input ?? {}) as Record<string, unknown>;

  const str = (key: string): string => (typeof raw[key] === 'string' ? (raw[key] as string).trim() : '');

  const name = str('name');
  if (name.length < INQUIRY_RULES.name.min) errors.name = 'Please enter your full name.';
  else if (name.length > INQUIRY_RULES.name.max) errors.name = `Names are limited to ${INQUIRY_RULES.name.max} characters.`;

  const phone = normalizePhone(str('phone'));
  if (!phone) errors.phone = 'Please enter a phone number we can reach you on.';
  else if (!PHONE_RE.test(phone)) errors.phone = 'Enter 8 to 15 digits, with an optional country code.';

  const email = str('email');
  if (email && (email.length > INQUIRY_RULES.email.max || !EMAIL_RE.test(email))) {
    errors.email = 'Enter a valid email address, or leave this field empty.';
  }

  const service = str('service') || GENERAL_INQUIRY_SLUG;
  if (!isCatalogSlug(service) || !SLUG_RE.test(service)) {
    errors.service = 'Please choose a service from the list.';
  }

  const quantity = str('quantity');
  if (quantity.length > INQUIRY_RULES.quantity.max) {
    errors.quantity = `Keep this under ${INQUIRY_RULES.quantity.max} characters, e.g. "100 pieces".`;
  }

  const description = str('description');
  if (description.length < INQUIRY_RULES.description.min) {
    errors.description = `Tell us a little more — at least ${INQUIRY_RULES.description.min} characters.`;
  } else if (description.length > INQUIRY_RULES.description.max) {
    errors.description = `Please keep this under ${INQUIRY_RULES.description.max} characters.`;
  }

  const contactMethod = str('contactMethod') as ContactMethod;
  if (!CONTACT_METHODS.includes(contactMethod)) {
    errors.contactMethod = 'Please choose how we should contact you.';
  }

  const sourcePage = str('sourcePage');
  if (sourcePage.length > 200) {
    errors.sourcePage = 'Invalid source page.';
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    data: {
      name,
      phone,
      email: email || null,
      service,
      quantity: quantity || null,
      description,
      contactMethod,
      sourcePage: sourcePage || null,
    },
  };
}

/** Honeypot: bots fill invisible fields; humans never see them. */
export function isHoneypotFilled(input: unknown): boolean {
  const raw = (input ?? {}) as Record<string, unknown>;
  return typeof raw.company === 'string' && raw.company.length > 0;
}

export function isStatus(value: unknown): value is InquiryStatus {
  return typeof value === 'string' && (INQUIRY_STATUSES as readonly string[]).includes(value);
}

export { catalogSlugs };
