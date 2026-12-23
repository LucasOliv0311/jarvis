import { existsSync } from 'node:fs';
import pg from 'pg';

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
  return new pg.Pool(getTestDatabaseConfig());
}
