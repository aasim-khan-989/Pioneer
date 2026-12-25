import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

/**
 * Minimal boot smoke test without a database: the Express app must build with
 * all feature routes mounted and without throwing. Network-dependent and
 * rate-limiter edge cases are verified manually / in deployment instead, to
 * keep the local test loop fast and hang-free on Windows.
 */

test('app builds with all routes mounted', () => {
  const app = createApp();
  assert.equal(typeof app, 'function');
});

test('inquiry validation errors surface through the service layer', async () => {
  const { parseInquiry } = await import('../src/features/inquiries/inquiry.service.js');
  assert.throws(
    () => parseInquiry({ name: 'A', phone: 'x', description: 'short' }),
    (error: unknown) => {
      const fields = (error as { fields?: Record<string, string> }).fields ?? {};
      return Boolean(fields.name && fields.phone);
    },
  );
});

test('honeypot submissions are rejected by the service layer', async () => {
  const { parseInquiry } = await import('../src/features/inquiries/inquiry.service.js');
  assert.throws(() =>
    parseInquiry({ name: 'Bot', phone: '39823150727', service: 'general', description: 'spam submission here', contactMethod: 'phone', company: 'Bot Corp' }),
  );
});

test('valid inquiries parse cleanly', async () => {
  const { parseInquiry } = await import('../src/features/inquiries/inquiry.service.js');
  const parsed = parseInquiry({
    name: 'Real Person', phone: '398 231 50 727', service: 'trophies',
    description: 'Ten trophies for our annual event.', contactMethod: 'phone',
  });
  assert.equal(parsed.phone, '39823150727');
  assert.equal(parsed.service, 'trophies');
});
