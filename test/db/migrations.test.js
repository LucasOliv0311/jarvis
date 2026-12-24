import assert from 'node:assert/strict';
import test from 'node:test';
import { runMigrations } from '../../src/db/migrate.js';
import { createTestPool } from '../helpers/database.js';

test('aplica migrações uma vez e não reaplica em execuções seguintes', async () => {
  const pool = createTestPool();
  const silentLogger = { log() {} };

  try {
    await pool.query('DROP TABLE IF EXISTS scheduled_reminders');
    await pool.query('DROP TABLE IF EXISTS financial_records');
    await pool.query('DROP TABLE IF EXISTS schema_migrations');

    const firstRun = await runMigrations(pool, { logger: silentLogger });
    assert.deepEqual(firstRun, [
      '001_create_financial_records.sql',
      '002_create_scheduled_reminders.sql',
    ]);

    const secondRun = await runMigrations(pool, { logger: silentLogger });
    assert.deepEqual(secondRun, []);

    const applied = await pool.query('SELECT name FROM schema_migrations ORDER BY name');
    assert.deepEqual(
      applied.rows.map((row) => row.name),
      [
        '001_create_financial_records.sql',
        '002_create_scheduled_reminders.sql',
      ],
    );

    const table = await pool.query(
      "SELECT to_regclass('public.financial_records') AS table_name",
    );
    assert.equal(table.rows[0].table_name, 'financial_records');
  } finally {
    await pool.end();
  }
});
