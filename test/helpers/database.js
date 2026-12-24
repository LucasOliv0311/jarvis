import { existsSync } from 'node:fs';
import { createPool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migrate.js';

let envLoaded = false;

function ensureEnvLoaded() {
  if (!envLoaded && !process.env.PGUSER && existsSync('.env')) {
    process.loadEnvFile('.env');
    envLoaded = true;
  }
}

export function getTestDatabaseConfig() {
  ensureEnvLoaded();

  return {
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    database: process.env.TEST_PGDATABASE || `${process.env.PGDATABASE || 'jarvis'}_test`,
  };
}

export function createTestPool() {
  return createPool(getTestDatabaseConfig());
}

export async function prepareTestDatabase(pool) {
  await pool.query('DROP TABLE IF EXISTS scheduled_reminders');
  await pool.query('DROP TABLE IF EXISTS financial_records');
  await pool.query('DROP TABLE IF EXISTS schema_migrations');
  await runMigrations(pool, { logger: { log() {} } });
  await pool.query('TRUNCATE TABLE scheduled_reminders, financial_records RESTART IDENTITY CASCADE');
}
