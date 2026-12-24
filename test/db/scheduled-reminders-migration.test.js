import assert from 'node:assert/strict';
import test from 'node:test';
import { createTestPool, prepareTestDatabase } from '../helpers/database.js';

test('migração cria tabela de lembretes com estados e índices', async () => {
  const pool = createTestPool();

  try {
    await pool.query('DROP TABLE IF EXISTS scheduled_reminders');
    await pool.query('DROP TABLE IF EXISTS financial_records');
    await pool.query('DROP TABLE IF EXISTS schema_migrations');
    await prepareTestDatabase(pool);

    const columns = await pool.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = 'scheduled_reminders'
      ORDER BY ordinal_position
    `);

    assert.deepEqual(
      columns.rows.map((row) => row.column_name),
      [
        'id',
        'message',
        'scheduled_at',
        'status',
        'attempt_count',
        'last_attempt_at',
        'next_attempt_at',
        'last_error',
        'reserved_at',
        'sent_at',
        'cancelled_at',
        'created_at',
        'updated_at',
      ],
    );

    await pool.query(`
      INSERT INTO scheduled_reminders (message, scheduled_at)
      VALUES ('natal', NOW() + INTERVAL '1 day')
    `);

    const row = await pool.query(
      `SELECT status, attempt_count FROM scheduled_reminders WHERE message = 'natal'`,
    );
    assert.deepEqual(row.rows, [{ status: 'pending', attempt_count: 0 }]);

    await assert.rejects(
      pool.query(`
        INSERT INTO scheduled_reminders (message, scheduled_at, status)
        VALUES ('inválido', NOW(), 'invalid')
      `),
    );

    const indexes = await pool.query(`
      SELECT indexname
      FROM pg_indexes
      WHERE tablename = 'scheduled_reminders'
      ORDER BY indexname
    `);
    assert.equal(indexsContain(indexes.rows, 'idx_scheduled_reminders_due'), true);
    assert.equal(indexsContain(indexes.rows, 'idx_scheduled_reminders_pending_order'), true);
  } finally {
    await pool.end();
  }
});

function indexsContain(rows, name) {
  return rows.some((row) => row.indexname === name);
}
