import assert from 'node:assert/strict';
import test from 'node:test';
import { createReminderWorker } from '../../src/reminders/worker.js';
import { createTestPool, prepareTestDatabase } from '../helpers/database.js';
import { createScheduledReminder } from '../../src/reminders/reminders.js';

test('worker envia lembrete vencido e não envia lembrete futuro', async () => {
  const pool = createTestPool();
  const sent = [];

  try {
    await prepareTestDatabase(pool);

    await createScheduledReminder(pool, {
      message: 'vencido',
      scheduledAt: new Date(Date.now() - 60_000),
    });
    await createScheduledReminder(pool, {
      message: 'futuro',
      scheduledAt: new Date(Date.now() + 60_000),
    });

    const worker = createReminderWorker({
      pool,
      sendReminder: async (message) => {
        sent.push(message);
      },
      intervalMs: 1000,
      setIntervalFn() {
        return 1;
      },
      clearIntervalFn() {},
    });

    await worker.runOnce();

    assert.deepEqual(sent, ['Lembrete: vencido']);

    const remaining = await pool.query(
      `SELECT message, status FROM scheduled_reminders ORDER BY id ASC`,
    );
    assert.deepEqual(remaining.rows, [
      { message: 'vencido', status: 'sent' },
      { message: 'futuro', status: 'pending' },
    ]);
  } finally {
    await pool.end();
  }
});

test('worker registra falha e mantém limite de tentativas', async () => {
  const pool = createTestPool();
  const logs = [];

  try {
    await prepareTestDatabase(pool);

    await createScheduledReminder(pool, {
      message: 'falha',
      scheduledAt: new Date(Date.now() - 60_000),
    });

    const worker = createReminderWorker({
      pool,
      sendReminder: async () => {
        throw new Error('falha simulada');
      },
      logger: { error(...args) { logs.push(args.join(' ')); } },
      intervalMs: 1000,
      setIntervalFn() {
        return 1;
      },
      clearIntervalFn() {},
    });

    await worker.runOnce();

    const row = await pool.query(
      `SELECT status, attempt_count, last_error FROM scheduled_reminders WHERE message = 'falha'`,
    );
    assert.equal(row.rows[0].status, 'pending');
    assert.equal(row.rows[0].attempt_count, 1);
    assert.equal(row.rows[0].last_error, 'falha simulada');
    assert.equal(logs.length, 1);
  } finally {
    await pool.end();
  }
});

test('stop encerra polling e runOnce não inicia após shutdown', async () => {
  const pool = createTestPool();
  let intervalCalls = 0;
  let cleared = false;

  try {
    await prepareTestDatabase(pool);

    const worker = createReminderWorker({
      pool,
      sendReminder: async () => {},
      intervalMs: 100,
      setIntervalFn(callback) {
        intervalCalls += 1;
        callback;
        return 42;
      },
      clearIntervalFn(id) {
        assert.equal(id, 42);
        cleared = true;
      },
    });

    worker.start();
    await worker.stop();
    await worker.runOnce();

    assert.equal(intervalCalls, 1);
    assert.equal(cleared, true);
  } finally {
    await pool.end();
  }
});
