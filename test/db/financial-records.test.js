import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFinancialRecord,
  getFinancialRecordById,
  getMonthlyFinancialSummary,
  listFinancialRecords,
} from '../../src/db/financial-records.js';
import { createTestPool, prepareTestDatabase } from '../helpers/database.js';

test('persiste despesa e ganho e recupera registros após nova conexão', async () => {
  const pool = createTestPool();
  let expense;
  let income;

  try {
    await prepareTestDatabase(pool);

    expense = await createFinancialRecord(pool, {
      type: 'expense',
      amount: '20.00',
      occurredOn: '2026-12-23',
      description: 'açaí',
    });
    income = await createFinancialRecord(pool, {
      type: 'income',
      amount: '300.00',
      occurredOn: '2026-12-23',
      description: 'salário',
    });

    assert.ok(expense.id);
    assert.equal(expense.type, 'expense');
    assert.equal(expense.amount, '20.00');
    assert.equal(expense.occurred_on, '2026-12-23');
    assert.equal(expense.description, 'açaí');

    assert.ok(income.id);
    assert.equal(income.type, 'income');
    assert.equal(income.amount, '300.00');
    assert.equal(income.occurred_on, '2026-12-23');
    assert.equal(income.description, 'salário');
  } finally {
    await pool.end();
  }

  const secondPool = createTestPool();

  try {
    const fetchedExpense = await getFinancialRecordById(secondPool, expense.id);
    assert.deepEqual(fetchedExpense, expense);

    const records = await listFinancialRecords(secondPool);
    assert.equal(records.length, 2);
    assert.deepEqual(
      records.map((record) => ({ id: record.id, type: record.type })),
      [
        { id: expense.id, type: 'expense' },
        { id: income.id, type: 'income' },
      ],
    );
  } finally {
    await secondPool.end();
  }
});

test('calcula resumo mensal sem ponto flutuante e ignora meses fora do período', async () => {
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
      type: 'income',
      amount: '300.50',
      occurredOn: '2026-12-31',
      description: 'freela',
    });
    await createFinancialRecord(pool, {
      type: 'expense',
      amount: '600.25',
      occurredOn: '2026-12-15',
      description: 'contas',
    });
    await createFinancialRecord(pool, {
      type: 'income',
      amount: '9999.00',
      occurredOn: '2026-11-30',
      description: 'fora do mês',
    });

    assert.deepEqual(
      await getMonthlyFinancialSummary(pool, { year: 2026, month: 12 }),
      {
        income: '1800.50',
        expense: '600.25',
        balance: '1200.25',
      },
    );

    assert.deepEqual(
      await getMonthlyFinancialSummary(pool, { year: 2026, month: 11 }),
      {
        income: '9999.00',
        expense: '0.00',
        balance: '9999.00',
      },
    );

    assert.deepEqual(
      await getMonthlyFinancialSummary(pool, { year: 2027, month: 1 }),
      {
        income: '0.00',
        expense: '0.00',
        balance: '0.00',
      },
    );
  } finally {
    await pool.end();
  }
});

test('propaga falha da consulta mensal sem mascarar ou transformar o erro', async () => {
  const pool = {
    async query() {
      throw new Error('detalhe sensível do PostgreSQL');
    },
  };

  await assert.rejects(
    getMonthlyFinancialSummary(pool, { year: 2026, month: 12 }),
    /detalhe sensível do PostgreSQL/,
  );
});

test('respeita restrições de tipo e valor no banco', async () => {
  const pool = createTestPool();

  try {
    await prepareTestDatabase(pool);

    await assert.rejects(
      createFinancialRecord(pool, {
        type: 'invalid',
        amount: '10.00',
        occurredOn: '2026-12-23',
        description: 'teste',
      }),
    );

    await assert.rejects(
      createFinancialRecord(pool, {
        type: 'expense',
        amount: '0.00',
        occurredOn: '2026-12-23',
        description: 'teste',
      }),
    );
  } finally {
    await pool.end();
  }
});
