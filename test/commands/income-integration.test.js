import assert from 'node:assert/strict';
import test from 'node:test';
import { createFinanceCommandRegistry } from '../../src/commands/finance-registry.js';
import { createCommandRouter } from '../../src/commands/router.js';
import { createTestPool, prepareTestDatabase } from '../helpers/database.js';

test('registra despesa e ganho de forma distinta e valida erros sem persistir', async () => {
  const pool = createTestPool();
  const router = createCommandRouter({
    registry: createFinanceCommandRegistry({ pool, timeZone: 'UTC' }),
  });

  try {
    await prepareTestDatabase(pool);

    const expenseResponse = await router.route(
      '!despesa 20,5 23/12/2026 açaí com granola',
    );
    const incomeResponse = await router.route(
      '!ganho 300 23/12/2026 salário',
    );

    assert.equal(
      expenseResponse,
      'Despesa registrada: R$ 20,50 em 23/12/2026 - açaí com granola.',
    );
    assert.equal(
      incomeResponse,
      'Ganho registrado: R$ 300,00 em 23/12/2026 - salário.',
    );

    const records = await pool.query(
      `SELECT type, amount::text AS amount, occurred_on::text AS occurred_on, description
       FROM financial_records
       ORDER BY type ASC`,
    );
    assert.deepEqual(records.rows, [
      {
        type: 'expense',
        amount: '20.50',
        occurred_on: '2026-12-23',
        description: 'açaí com granola',
      },
      {
        type: 'income',
        amount: '300.00',
        occurred_on: '2026-12-23',
        description: 'salário',
      },
    ]);

    for (const command of [
      '!ganho 0 23/12/2026 bônus',
      '!ganho 300 31/02/2026 bônus',
      '!ganho 300 23/12/2026',
    ]) {
      const response = await router.route(command);
      assert.match(response, /^Erro:/, `comando deveria falhar: ${command}`);
    }

    const count = await pool.query('SELECT COUNT(*)::int AS total FROM financial_records');
    assert.equal(count.rows[0].total, 2);
  } finally {
    await pool.end();
  }
});
