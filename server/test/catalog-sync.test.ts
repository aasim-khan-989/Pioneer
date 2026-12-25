import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { catalogServices, catalogSlugs, isCatalogSlug } from '../src/features/inquiries/catalog.js';

/**
 * Guard: the server's generated catalog must mirror the client's
 * client/src/data/services.ts. If this test fails after editing the client
 * catalog, regenerate with: node tmp/gen-server-catalog.mjs
 */

const clientSource = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'client', 'src', 'data', 'services.ts'),
  'utf8',
);

test('server catalog has 16 services', () => {
  assert.equal(catalogServices.length, 16);
});

test('server catalog slugs match the client catalog', () => {
  // Only the services array — serviceGroups also use slug/name fields.
  const servicesSection = clientSource.slice(clientSource.indexOf('export const services'));
  const clientSlugs = [...servicesSection.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);
  assert.ok(clientSlugs.length >= 16, 'client catalog slugs not found — check the regex');
  assert.deepEqual(
    [...catalogSlugs].sort(),
    [...new Set(clientSlugs)].sort(),
  );
});

test('server catalog names match the client catalog', () => {
  const servicesSection = clientSource.slice(clientSource.indexOf('export const services'));
  for (const service of catalogServices) {
    assert.ok(servicesSection.includes(`name: '${service.name}'`), `client is missing service name: ${service.name}`);
  }
});

test('general inquiry slug is always accepted', () => {
  assert.equal(isCatalogSlug('general'), true);
  assert.equal(isCatalogSlug('nope'), false);
});
