import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/index.js';
import { createTestPool } from '../helpers/database.js';

const OWNER = '5511999999999@c.us';

function createFakeWhatsAppClientFactory() {
  const state = { options: null, client: null };

  function factory(options) {
    state.options = options;
    const listeners = new Map();
    const client = {
      info: { wid: { _serialized: OWNER } },
      initializeCalls: 0,
      destroyCalls: 0,
      on(event, listener) {
        listeners.set(event, listener);
        return this;
      },
      async initialize() {
        this.initializeCalls += 1;
        listeners.get('ready')?.();
      },
      async destroy() {
        this.destroyCalls += 1;
      },
      async emitMessage(message) {
        await options.onMessage(message);
      },
    };
    state.client = client;
    return client;
  }

  return { state, factory };
}

test('inicializa migrações, WhatsApp e processa despesa de ponta a ponta', async () => {
  const pool = createTestPool();
  const { state, factory } = createFakeWhatsAppClientFactory();
  const logs = [];
  const errors = [];
  const logger = {
    log(...args) {
      logs.push(args.join(' '));
    },
    error(...args) {
      errors.push(args.join(' '));
    },
  };
  const config = {
    db: {},
    ownerWhatsAppId: OWNER,
    botTimezone: 'America/Sao_Paulo',
    whatsappSessionPath: '.sessao-teste',
  };

  try {
    await pool.query('DROP TABLE IF EXISTS scheduled_reminders');
    await pool.query('DROP TABLE IF EXISTS financial_records');
    await pool.query('DROP TABLE IF EXISTS schema_migrations');

    const app = createApp({
      config,
      pool,
      logger,
      createWhatsAppClientFn: factory,
      resolveAuthenticatedAccountIdsFn: async (_client, ownerId) => [
        ownerId,
        '60060940107990@lid',
      ],
    });

    await app.start();

    assert.equal(state.options.sessionPath, '.sessao-teste');
    assert.equal(state.client.initializeCalls, 1);
    assert.deepEqual(errors, []);

    const tables = await pool.query(
      `SELECT
         to_regclass('public.financial_records')::text AS records,
         to_regclass('public.schema_migrations')::text AS migrations`,
    );
    assert.deepEqual(tables.rows[0], {
      records: 'financial_records',
      migrations: 'schema_migrations',
    });

    const replies = [];
    await state.client.emitMessage({
      fromMe: true,
      from: OWNER,
      to: '60060940107990@lid',
      author: '60060940107990@lid',
      body: '!despesa 20,5 23/12/2026 açaí com granola',
      async reply(response) {
        replies.push(response);
      },
    });

    assert.deepEqual(replies, [
      'Despesa registrada: R$ 20,50 em 23/12/2026 - açaí com granola.',
    ]);
    const records = await pool.query(
      `SELECT type, amount::text AS amount, occurred_on::text AS occurred_on, description
       FROM financial_records`,
    );
    assert.deepEqual(records.rows, [
      {
        type: 'expense',
        amount: '20.50',
        occurred_on: '2026-12-23',
        description: 'açaí com granola',
      },
    ]);

    await app.stop();
    assert.equal(state.client.destroyCalls, 1);
    await assert.rejects(() => pool.query('SELECT 1'));
  } finally {
    await pool.end().catch(() => {});
  }
});

test('inicia worker de lembretes após autenticação e o encerra no shutdown', async () => {
  const pool = createTestPool();
  const { state, factory } = createFakeWhatsAppClientFactory();
  let workerStarted = false;
  let workerStopped = false;
  let sentMessage = null;

  const app = createApp({
    config: {
      db: {},
      ownerWhatsAppId: OWNER,
      botTimezone: 'America/Sao_Paulo',
      whatsappSessionPath: '.sessao-teste',
    },
    pool,
    logger: { log() {}, error() {} },
    createWhatsAppClientFn: factory,
    resolveAuthenticatedAccountIdsFn: async () => [OWNER],
    createReminderWorkerFn(options) {
      sentMessage = typeof options.sendReminder === 'function' ? 'configured' : null;
      return {
        start() {
          workerStarted = true;
        },
        async stop() {
          workerStopped = true;
        },
      };
    },
  });

  try {
    await app.start();
    assert.equal(workerStarted, true);
    assert.equal(sentMessage, 'configured');
    await app.stop();
    assert.equal(workerStopped, true);
  } finally {
    await pool.end().catch(() => {});
  }
});

test('encerra cliente e pool quando a inicialização falha', async () => {
  const pool = createTestPool();
  const errors = [];
  const { state, factory } = createFakeWhatsAppClientFactory();

  const app = createApp({
    config: {
      db: {},
      ownerWhatsAppId: OWNER,
      botTimezone: 'America/Sao_Paulo',
      whatsappSessionPath: '.sessao-teste',
    },
    pool,
    logger: {
      log() {},
      error(...args) {
        errors.push(args.join(' '));
      },
    },
    createWhatsAppClientFn(options) {
      const client = factory(options);
      client.initialize = async () => {
        throw new Error('falha simulada no WhatsApp');
      };
      return client;
    },
  });

  await assert.rejects(() => app.start(), /falha simulada no WhatsApp/);

  assert.equal(state.client.destroyCalls, 1);
  await assert.rejects(() => pool.query('SELECT 1'));
  await pool.end().catch(() => {});
  assert.deepEqual(errors, []);
});
