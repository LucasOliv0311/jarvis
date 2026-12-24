import assert from 'node:assert/strict';
import test from 'node:test';
import { createFinancialCommand } from '../../src/commands/financial-command.js';

function createExpenseCommand({ persistRecord, logger = { error() {} } }) {
  return createFinancialCommand({
    name: 'despesa',
    type: 'expense',
    timeZone: 'UTC',
    logger,
    persistRecord,
  });
}

test('comando válido persiste dados normalizados e confirma o registro', async () => {
  const received = [];
  const command = createExpenseCommand({
    async persistRecord(record) {
      received.push(record);
      return {
        id: 'id-1',
        type: record.type,
        amount: record.amount,
        occurred_on: record.occurredOn,
        description: record.description,
      };
    },
  });

  const response = await command.execute('20,5 23/12/2026  açaí com granola  ');

  assert.deepEqual(received, [
    {
      type: 'expense',
      amount: '20.50',
      occurredOn: '2026-12-23',
      description: 'açaí com granola',
    },
  ]);
  assert.equal(
    response,
    'Despesa registrada: R$ 20,50 em 23/12/2026 - açaí com granola.',
  );
});

test('comando inválido responde erro e não chama a persistência', async () => {
  let persisted = false;
  const command = createExpenseCommand({
    async persistRecord() {
      persisted = true;
    },
  });

  const invalidCases = [
    ['0 23/12/2026 açaí', 'Erro: valor inválido. Informe um número positivo com até duas casas decimais.'],
    ['abc 23/12/2026 açaí', 'Erro: valor inválido. Informe um número positivo com até duas casas decimais.'],
    ['20 31/02/2026 açaí', 'Erro: data inválida. Use DD/MM ou DD/MM/AAAA.'],
    ['20 23/12/2026', 'Erro: informe uma descrição para o registro.'],
  ];

  for (const [args, expectedResponse] of invalidCases) {
    assert.equal(await command.execute(args), expectedResponse);
  }

  assert.equal(persisted, false);
});

test('falha de persistência retorna erro genérico, registra log e não confirma sucesso', async () => {
  const logged = [];
  const command = createExpenseCommand({
    async persistRecord() {
      throw new Error('conexão recusada');
    },
    logger: {
      error(...args) {
        logged.push(args.join(' '));
      },
    },
  });

  const response = await command.execute('20 23/12/2026 açaí');

  assert.equal(
    response,
    'Erro: não foi possível salvar o registro. Tente novamente.',
  );
  assert.doesNotMatch(response, /registrad/i);
  assert.equal(logged.length, 1);
  assert.match(logged[0], /conexão recusada/);
});

test('falha de persistência não vaza dados financeiros no log', async () => {
  const logged = [];
  const command = createExpenseCommand({
    async persistRecord() {
      throw new Error('falha simulada');
    },
    logger: {
      error(...args) {
        logged.push(args.join(' '));
      },
    },
  });

  await command.execute('123,45 23/12/2026 segredo financeiro');

  assert.equal(logged.length, 1);
  assert.doesNotMatch(logged[0], /123,45|segredo financeiro/);
});
