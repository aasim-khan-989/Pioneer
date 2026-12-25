import { config } from '../platform/config.js';
import { closeDatabase, query } from '../platform/db.js';
import { hashPassword } from '../platform/password.js';

/**
 * Creates or updates an admin login. Interactive-free usage:
 *   npm run seed:admin -- --email you@example.com --password "long-secret"
 * The password is read from the argument or from ADMIN_PASSWORD.
 */

function readArgs(): { email?: string; password?: string } {
  const args = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const index = args.indexOf(flag);
    return index !== -1 ? args[index + 1] : undefined;
  };
  return { email: get('--email'), password: get('--password') ?? process.env.ADMIN_PASSWORD };
}

async function main(): Promise<void> {
  if (!config.databaseUrl) {
    console.error('DATABASE_URL is not set. Configure the database first (npm run migrate).');
    process.exit(1);
  }

  const { email, password } = readArgs();
  if (!email || !password) {
    console.error('Usage: npm run seed:admin -- --email you@example.com --password "long-secret"');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('Choose a password of at least 10 characters.');
    process.exit(1);
  }

  const hash = await hashPassword(password);
  await query(
    `INSERT INTO admin_users (email, password_hash, role) VALUES ($1, $2, 'owner')
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [email.trim().toLowerCase(), hash],
  );

  await closeDatabase();
  console.log(`Admin ready: ${email.trim().toLowerCase()}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
