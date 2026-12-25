import { createApp } from './app.js';
import { config } from './platform/config.js';
import { closeDatabase, databaseState } from './platform/db.js';

const app = createApp();
const server = app.listen(config.port, () => {
  const db = databaseState() === 'unconfigured' ? 'no DATABASE_URL — sample mode' : 'DATABASE_URL configured';
  console.log(`Pioneer API listening on http://localhost:${config.port} (${db})`);
});

async function shutdown(): Promise<void> {
  server.close();
  await closeDatabase();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
