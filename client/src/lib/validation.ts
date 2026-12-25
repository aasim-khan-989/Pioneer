import { GENERAL_INQUIRY_SLUG, type ContactMethod, type InquiryInput } from './api-types';
import { serviceSlugs } from '@/data/services';

/** Limits shared with the server-side rules (see server/src/features/inquiries). */
export const INQUIRY_RULES = {
  name: { min: 2, max: 80 },
  phone: { minDigits: 8, maxDigits: 15 },
  email: { max: 120 },
  quantity: { max: 60 },
  description: { min: 10, max: 2000 },
} as const;

export type FieldErrors = Partial<Record<keyof InquiryInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?\d{8,15}$/;
const CONTACT_METHODS: readonly ContactMethod[] = ['phone', 'whatsapp', 'email'];

/** Removes the spacing and punctuation people type in phone numbers. */
export function normalizePhone(value: string): string {
  return value.replace(/[\s().-]/g, '');
}

/**
 * Client-side validation for the inquiry form. It mirrors the server rules so
 * visitors get immediate feedback; the server always re-validates.
 */
export function validateInquiry(input: InquiryInput): FieldErrors {
  const errors: FieldErrors = {};

  const name = input.name.trim();
  if (name.length < INQUIRY_RULES.name.min) errors.name = 'Please enter your full name.';
  else if (name.length > INQUIRY_RULES.name.max) errors.name = `Names are limited to ${INQUIRY_RULES.name.max} characters.`;

  const phone = normalizePhone(input.phone);
  if (!phone) errors.phone = 'Please enter a phone number we can reach you on.';
  else if (!PHONE_RE.test(phone)) errors.phone = 'Enter 8 to 15 digits, with an optional country code.';

  const email = input.email?.trim() ?? '';
  if (email && (email.length > INQUIRY_RULES.email.max || !EMAIL_RE.test(email))) {
    errors.email = 'Enter a valid email address, or leave this field empty.';
  }

  if (!input.service) {
    errors.service = 'Please choose a service.';
  } else if (input.service !== GENERAL_INQUIRY_SLUG && !serviceSlugs.includes(input.service)) {
    errors.service = 'Please choose a service from the list.';
  }

  const quantity = input.quantity?.trim() ?? '';
  if (quantity.length > INQUIRY_RULES.quantity.max) {
    errors.quantity = `Keep this under ${INQUIRY_RULES.quantity.max} characters, e.g. "100 pieces".`;
  }

  const description = input.description.trim();
  if (description.length < INQUIRY_RULES.description.min) {
    errors.description = `Tell us a little more — at least ${INQUIRY_RULES.description.min} characters.`;
  } else if (description.length > INQUIRY_RULES.description.max) {
    errors.description = `Please keep this under ${INQUIRY_RULES.description.max} characters.`;
  }

  if (!CONTACT_METHODS.includes(input.contactMethod)) {
    errors.contactMethod = 'Please choose how we should contact you.';
  }

  return errors;
}
