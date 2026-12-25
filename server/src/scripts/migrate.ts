import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../platform/config.js';
import { closeDatabase, query, databaseState } from '../platform/db.js';
import { catalogServices } from '../features/inquiries/catalog.js';

/**
 * Applies SQL migrations in filename order, then upserts the service catalog
 * so the `services` table mirrors client/src/data/services.ts.
 * Requires DATABASE_URL. Usage: npm run migrate
 */

async function main(): Promise<void> {
  if (!config.databaseUrl) {
    console.error('DATABASE_URL is not set. Add it to server/.env or your environment, then run again.');
    process.exit(1);
  }

  const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'migrations');
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();

  for (const file of files) {
    const sql = readFileSync(join(dir, file), 'utf8');
    process.stdout.write(`Applying ${file} … `);
    try {
      await query(sql);
      console.log('done');
    } catch (error) {
      console.log('FAILED');
      console.error(error instanceof Error ? error.message : error);
      await closeDatabase();
      process.exit(1);
    }
  }

  process.stdout.write('Syncing service catalog … ');
  for (const service of catalogServices) {
    await query(
      `INSERT INTO services (slug, name, description, image, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, image = EXCLUDED.image`,
      [service.slug, service.name, service.summary, service.image],
    );
  }
  console.log(`done (${catalogServices.length} services)`);

  await closeDatabase();
  console.log(`Migrations complete. Database state: ${databaseState()}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
