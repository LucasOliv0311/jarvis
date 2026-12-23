import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pg from 'pg';

const defaultMigrationsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../db/migrations',
);

export async function runMigrations(pool, { migrationsDir = defaultMigrationsDir, logger = console } = {}) {
  const files = (await fs.readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
    await pool.query(sql);
    logger.log(`Migração aplicada: ${file}`);
  }

  return files;
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const pool = new pg.Pool();

  try {
    const applied = await runMigrations(pool);
    if (applied.length === 0) {
      console.log('Nenhuma migração encontrada.');
    }
  } catch (error) {
    console.error('Falha ao aplicar migrações:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
