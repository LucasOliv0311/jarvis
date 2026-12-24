import assert from 'node:assert/strict';
import test from 'node:test';
import { createFinanceCommandRegistry } from '../../src/commands/finance-registry.js';
import { createCommandRouter } from '../../src/commands/router.js';
import { createTestPool, prepareTestDatabase } from '../helpers/database.js';
import { createFinancialRecord } from '../../src/db/financial-records.js';

test('roteia resumo completo e filtrado com dados reais do PostgreSQL', async () => {
  const pool = createTestPool();

  try {
    await prepareTestDatabase(pool);

    await createFinancialRecord(pool, {
      type: 'income',
      amount: '1500.00',
      occurredOn: '2026-12-01',
      description: 'salário',
    });
    await createFinancialRecord(pool, {
      type: 'expense',
      amount: '600.25',
      occurredOn: '2026-12-15',
      description: 'contas',
    });

    const router = createCommandRouter({
      registry: createFinanceCommandRegistry({
        pool,
        timeZone: 'UTC',
      }),
    });

    assert.equal(
      await router.route('!resumo 12/2026'),
      'Resumo de dezembro/2026:\nGanhos: R$ 1.500,00\nDespesas: R$ 600,25\nSaldo: R$ 899,75',
    );
    assert.equal(
      await router.route('!resumo 12/2026 ganho'),
      'Resumo de dezembro/2026:\nGanhos: R$ 1.500,00',
    );
    assert.equal(
      await router.route('!resumo 12/2026 despesa'),
      'Resumo de dezembro/2026:\nDespesas: R$ 600,25',
    );
    assert.equal(
      await router.route('!resumo 12/2026 saldo'),
      'Resumo de dezembro/2026:\nSaldo: R$ 899,75',
    );
    assert.equal(
      await router.route('!resumo 01/2025'),
      'Resumo de janeiro/2025:\nGanhos: R$ 0,00\nDespesas: R$ 0,00\nSaldo: R$ 0,00',
    );
  } finally {
    await pool.end();
  }
});

test('não consulta dados após período ou filtro inválido', async () => {
  const pool = createTestPool();

  try {
    await prepareTestDatabase(pool);
    const router = createCommandRouter({
      registry: createFinanceCommandRegistry({
        pool,
        timeZone: 'UTC',
      }),
    });

    assert.equal(
      await router.route('!resumo 13/2026'),
      'Erro: período inválido. Use MM/AAAA.',
    );
    assert.equal(
      await router.route('!resumo 12/2026 lucro'),
      'Erro: filtro inválido. Use ganho, despesa ou saldo.',
    );
  } finally {
    await pool.end();
  }
});
