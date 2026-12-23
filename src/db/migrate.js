import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pg from 'pg';

const defaultMigrationsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../db/migrations',
);

export async function runMigrations(
  pool,
  { migrationsDir = defaultMigrationsDir, logger = console } = {},
) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const files = (await fs.readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const appliedResult = await pool.query('SELECT name FROM schema_migrations');
  const alreadyApplied = new Set(appliedResult.rows.map((row) => row.name));
  const newlyApplied = [];

  for (const file of files) {
    if (alreadyApplied.has(file)) {
      continue;
    }

    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      newlyApplied.push(file);
      logger.log(`Migração aplicada: ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  return newlyApplied;
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const pool = new pg.Pool();

  try {
    const applied = await runMigrations(pool);
    if (applied.length === 0) {
      console.log('Nenhuma migração pendente.');
    }
  } catch (error) {
    console.error('Falha ao aplicar migrações:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
