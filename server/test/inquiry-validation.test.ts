import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateInquiry, normalizePhone, isHoneypotFilled, isStatus } from '../src/features/inquiries/inquiry.validation.js';

const valid = {
  name: 'Test Person',
  phone: '398 231 50 727',
  email: '',
  service: 'flex-printing',
  quantity: '2 pieces',
  description: 'A large banner for our shop opening next month.',
  contactMethod: 'phone',
  sourcePage: '/services/flex-printing',
};

test('accepts a fully valid inquiry', () => {
  const result = validateInquiry(valid);
  assert.ok('data' in result);
  assert.equal(result.data.name, 'Test Person');
  assert.equal(result.data.phone, '39823150727');
  assert.equal(result.data.email, null);
});

test('rejects a short name', () => {
  const result = validateInquiry({ ...valid, name: 'A' });
  assert.ok('errors' in result);
  assert.match(result.errors.name ?? '', /full name/);
});

test('rejects bad phone numbers', () => {
  for (const phone of ['', '123', 'abcdefghijk', '39823150727987654321']) {
    const result = validateInquiry({ ...valid, phone });
    assert.ok('errors' in result, `expected error for "${phone}"`);
    assert.ok(result.errors.phone);
  }
});

test('normalises phone separators', () => {
  assert.equal(normalizePhone('+91 (98) 765-4321'), '+91987654321');
});

test('rejects invalid optional email but allows empty', () => {
  assert.ok('data' in validateInquiry({ ...valid, email: '' }));
  const bad = validateInquiry({ ...valid, email: 'not-an-email' });
  assert.ok('errors' in bad);
  assert.ok(bad.errors.email);
});

test('rejects unknown service slugs and accepts general', () => {
  const unknown = validateInquiry({ ...valid, service: 'time-travel' });
  assert.ok('errors' in unknown);
  assert.ok(unknown.errors.service);
  assert.ok('data' in validateInquiry({ ...valid, service: 'general' }));
});

test('enforces description length bounds', () => {
  const short = validateInquiry({ ...valid, description: 'too short' });
  assert.ok('errors' in short && Boolean(short.errors.description));
  const long = validateInquiry({ ...valid, description: 'x'.repeat(2001) });
  assert.ok('errors' in long && Boolean(long.errors.description));
});

test('rejects unknown contact methods', () => {
  const result = validateInquiry({ ...valid, contactMethod: 'fax' as never });
  assert.ok('errors' in result && Boolean(result.errors.contactMethod));
});

test('honeypot detection', () => {
  assert.equal(isHoneypotFilled({ company: 'Bot Corp' }), true);
  assert.equal(isHoneypotFilled({ company: '' }), false);
  assert.equal(isHoneypotFilled({}), false);
});

test('status guard', () => {
  assert.equal(isStatus('new'), true);
  assert.equal(isStatus('in_progress'), true);
  assert.equal(isStatus('bogus'), false);
  assert.equal(isStatus(42), false);
});
