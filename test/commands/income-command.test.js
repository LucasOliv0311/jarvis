import assert from 'node:assert/strict';
import test from 'node:test';
import { createFinancialCommand } from '../../src/commands/financial-command.js';

function createIncomeCommand({ persistRecord, logger = { error() {} } }) {
  return createFinancialCommand({
    name: 'ganho',
    type: 'income',
    timeZone: 'UTC',
    logger,
    persistRecord,
  });
}

test('comando de ganho válido persiste tipo income e confirma o registro', async () => {
  const received = [];
  const command = createIncomeCommand({
    async persistRecord(record) {
      received.push(record);
      return {
        id: 'id-2',
        type: record.type,
        amount: record.amount,
        occurred_on: record.occurredOn,
        description: record.description,
      };
    },
  });

  const response = await command.execute('300,5 23/12/2026 salário com bônus');

  assert.deepEqual(received, [
    {
      type: 'income',
      amount: '300.50',
      occurredOn: '2026-12-23',
      description: 'salário com bônus',
    },
  ]);
  assert.equal(
    response,
    'Ganho registrado: R$ 300,50 em 23/12/2026 - salário com bônus.',
  );
});

test('comando de ganho inválido responde erro e não persiste', async () => {
  let persisted = false;
  const command = createIncomeCommand({
    async persistRecord() {
      persisted = true;
    },
  });

  for (const args of [
    '0 23/12/2026 bônus',
    '-10 23/12/2026 bônus',
    'abc 23/12/2026 bônus',
    '300 31/02/2026 bônus',
    '300 23/12/2026',
    '300',
  ]) {
    const response = await command.execute(args);
    assert.match(response, /^Erro:/, `comando deveria falhar: ${args}`);
  }

  assert.equal(persisted, false);
});

test('falha de persistência no ganho retorna erro genérico sem confirmar sucesso', async () => {
  const command = createIncomeCommand({
    async persistRecord() {
      throw new Error('falha simulada');
    },
  });

  const response = await command.execute('300 23/12/2026 salário');

  assert.equal(
    response,
    'Erro: não foi possível salvar o registro. Tente novamente.',
  );
  assert.doesNotMatch(response, /registrad/i);
});
