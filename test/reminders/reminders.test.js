import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cancelScheduledReminder,
  claimDueReminder,
  createScheduledReminder,
  listPendingReminders,
  markReminderFailed,
  markReminderSent,
} from '../../src/reminders/reminders.js';
import { createTestPool, prepareTestDatabase } from '../helpers/database.js';

test('cria, lista e cancela lembrete pendente', async () => {
  const pool = createTestPool();

  try {
    await prepareTestDatabase(pool);

    const created = await createScheduledReminder(pool, {
      message: 'natal',
      scheduledAt: new Date('2026-12-25T12:00:00Z'),
    });

    assert.equal(created.message, 'natal');
    assert.equal(created.status, 'pending');
    assert.equal(created.attempt_count, 0);
    assert.ok(Number(created.id) > 0);

    const pending = await listPendingReminders(pool);
    assert.equal(pending.length, 1);
    assert.equal(pending[0].id, created.id);

    const cancelled = await cancelScheduledReminder(pool, created.id);
    assert.equal(cancelled.status, 'cancelled');
    assert.deepEqual(await listPendingReminders(pool), []);

    assert.equal(await cancelScheduledReminder(pool, created.id), null);
  } finally {
    await pool.end();
  }
});

test('reserva vencido uma única vez e marca enviado ou falha', async () => {
  const pool = createTestPool();

  try {
    await prepareTestDatabase(pool);

    const created = await createScheduledReminder(pool, {
      message: 'teste único',
      scheduledAt: new Date('2026-12-23T10:00:00Z'),
    });

    const claimed = await claimDueReminder(pool, {
      now: new Date('2026-12-23T11:00:00Z'),
    });
    assert.equal(claimed.id, created.id);
    assert.equal(claimed.status, 'reserved');

    assert.equal(
      await claimDueReminder(pool, { now: new Date('2026-12-23T11:00:01Z') }),
      null,
    );

    assert.deepEqual(await markReminderSent(pool, created.id), {
      id: created.id,
      status: 'sent',
    });
  } finally {
    await pool.end();
  }
});

test('aplica retries limitados e muda para falhou', async () => {
  const pool = createTestPool();

  try {
    await prepareTestDatabase(pool);

    const created = await createScheduledReminder(pool, {
      message: 'retry',
      scheduledAt: new Date(Date.now() - 60_000),
    });

    await claimDueReminder(pool, { now: new Date() });

    let failed = await markReminderFailed(pool, {
      id: created.id,
      error: new Error('falha 1'),
      maxAttempts: 3,
      retryDelaySeconds: 0,
    });
    assert.equal(failed.status, 'pending');
    assert.equal(failed.attempt_count, 1);

    await claimDueReminder(pool, { now: new Date() });
    failed = await markReminderFailed(pool, {
      id: created.id,
      error: new Error('falha 2'),
      maxAttempts: 3,
      retryDelaySeconds: 0,
    });
    assert.equal(failed.status, 'pending');
    assert.equal(failed.attempt_count, 2);

    await claimDueReminder(pool, { now: new Date() });
    failed = await markReminderFailed(pool, {
      id: created.id,
      error: new Error('falha 3'),
      maxAttempts: 3,
      retryDelaySeconds: 0,
    });
    assert.equal(failed.status, 'failed');
    assert.equal(failed.attempt_count, 3);
  } finally {
    await pool.end();
  }
});
