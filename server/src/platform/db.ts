import { Pool, type PoolClient } from 'pg';
import { config } from './config.js';

/**
 * Database access. The database is optional: with no DATABASE_URL the server
 * still boots (admin reads serve sample data, writes return 503).
 */
let pool: Pool | null = null;
let state: 'unconfigured' | 'down' | 'up' = config.databaseUrl ? 'down' : 'unconfigured';

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: config.databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
    });
    pool.on('error', () => {
      state = 'down';
    });
  }
  return pool;
}

export function databaseState(): 'unconfigured' | 'down' | 'up' {
  return state;
}

export function databaseAvailable(): boolean {
  return state === 'up';
}

/** Runs a query; flips the state to "up" on first success. */
export async function query<T extends import('pg').QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<import('pg').QueryResult<T>> {
  const result = await getPool().query<T>(text, params as never[]);
  state = 'up';
  return result;
}

/**
 * Runs `fn` in a transaction. Returns null when the database is unavailable so
 * callers can degrade gracefully.
 */
export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T | null> {
  if (!config.databaseUrl) return null;
  let client: PoolClient;
  try {
    client = await getPool().connect();
  } catch {
    state = 'down';
    return null;
  }
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    state = 'up';
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

/** Checks connectivity for the health endpoint. Logs the reason when down. */
export async function pingDatabase(): Promise<'up' | 'down' | 'unconfigured'> {
  if (!config.databaseUrl) return 'unconfigured';
  try {
    await query('SELECT 1');
    return 'up';
  } catch (error) {
    state = 'down';
    // pg errors carry the reason (auth, DNS, SSL) but never the password.
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`[db] connection failed: ${reason}`);
    return 'down';
  }
}

export async function closeDatabase(): Promise<void> {
  await pool?.end();
  pool = null;
}
