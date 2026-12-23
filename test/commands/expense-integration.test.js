import assert from 'node:assert/strict';
import test from 'node:test';
import { createFinanceCommandRegistry } from '../../src/commands/finance-registry.js';
import { createCommandRouter } from '../../src/commands/router.js';
import { createTestPool, prepareTestDatabase } from '../helpers/database.js';

async function listExpenseRecords(pool) {
  const result = await pool.query(
    `SELECT type, amount::text AS amount, occurred_on::text AS occurred_on, description
     FROM financial_records
     ORDER BY created_at ASC, id ASC`,
  );
  return result.rows;
}

test('registra despesa válida via comando e persiste no PostgreSQL', async () => {
  const pool = createTestPool();
  const router = createCommandRouter({
    registry: createFinanceCommandRegistry({ pool, timeZone: 'UTC' }),
  });

  try {
    await prepareTestDatabase(pool);

    const response = await router.route(
      '!despesa 20,5 23/12/2026 açaí com granola',
    );

    assert.equal(
      response,
      'Despesa registrada: R$ 20,50 em 23/12/2026 - açaí com granola.',
    );
    assert.deepEqual(await listExpenseRecords(pool), [
      {
        type: 'expense',
        amount: '20.50',
        occurred_on: '2026-12-23',
        description: 'açaí com granola',
      },
    ]);
  } finally {
    await pool.end();
  }
});

test('comandos inválidos não persistem registros', async () => {
  const pool = createTestPool();
  const router = createCommandRouter({
    registry: createFinanceCommandRegistry({ pool, timeZone: 'UTC' }),
  });

  try {
    await prepareTestDatabase(pool);

    const invalidCommands = [
      '!despesa 0 23/12/2026 açaí',
      '!despesa -5 23/12/2026 açaí',
      '!despesa abc 23/12/2026 açaí',
      '!despesa 20 31/02/2026 açaí',
      '!despesa 20 23/12/2026',
      '!despesa 20',
      '!despesa',
    ];

    for (const command of invalidCommands) {
      const response = await router.route(command);
      assert.match(response, /^Erro:/, `comando deveria falhar: ${command}`);
    }

    assert.deepEqual(await listExpenseRecords(pool), []);
  } finally {
    await pool.end();
  }
});

test('falha do banco retorna erro genérico sem confirmar sucesso', async () => {
  const pool = createTestPool();
  const logged = [];
  const router = createCommandRouter({
    registry: createFinanceCommandRegistry({
      pool,
      timeZone: 'UTC',
      logger: {
        error(...args) {
          logged.push(args.join(' '));
        },
      },
    }),
  });

  try {
    await prepareTestDatabase(pool);
    await pool.end();

    const response = await router.route('!despesa 20 23/12/2026 açaí');

    assert.equal(
      response,
      'Erro: não foi possível salvar o registro. Tente novamente.',
    );
    assert.doesNotMatch(response, /registrad/i);
    assert.equal(logged.length, 1);
  } finally {
    await pool.end().catch(() => {});
  }
});
