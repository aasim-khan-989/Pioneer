import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Loads `.env` from the server directory when present (no dependency). Real
 * environment variables always win over file values.
 */
function loadEnvFile(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const file = join(here, '..', '..', '.env');
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return;
  }
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile();

function required(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value && value.length > 0 ? value : fallback;
}

/** Comma-separated env value → trimmed string list. */
function list(name: string, fallback: string): string[] {
  return required(name, fallback)
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  /** Where the client runs in development, for CORS credentials. Comma-separated list. */
  clientOrigins: list('CLIENT_ORIGIN', 'http://localhost:5173'),
  /** Empty means the database is optional and the server runs in sample mode. */
  databaseUrl: process.env.DATABASE_URL?.trim() ?? '',
  /** Secret for signing cookies. A development fallback keeps local runs simple. */
  sessionSecret: required('ADMIN_SESSION_SECRET', 'dev-only-insecure-secret-change-me'),
  /** Cookie lifetimes, in days. */
  adminSessionDays: 3,
  analyticsSessionDays: 7,
  /** Optional directory (client/dist) to serve in single-origin deployments. */
  staticDir: process.env.STATIC_DIR?.trim() ?? '',
  /** "development" | "production" — affects error detail and cookie secure flag. */
  nodeEnv: required('NODE_ENV', 'development'),
} as const;

export const isProduction = config.nodeEnv === 'production';
