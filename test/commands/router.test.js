import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFinancialCommand,
  parseFinancialCommandArgs,
} from '../../src/commands/financial-command.js';
import { createCommandRegistry } from '../../src/commands/registry.js';
import { createCommandRouter } from '../../src/commands/router.js';

function createExpenseCommandStub(persistRecord) {
  return createFinancialCommand({
    name: 'despesa',
    type: 'expense',
    timeZone: 'UTC',
    persistRecord,
    logger: { error() {} },
  });
}

test('encaminha comando de despesa com argumentos e descrição de múltiplas palavras', async () => {
  const received = [];
  const registry = createCommandRegistry([
    createExpenseCommandStub(async (record) => {
      received.push(record);
      return {
        type: record.type,
        amount: record.amount,
        occurred_on: record.occurredOn,
        description: record.description,
      };
    }),
  ]);
  const router = createCommandRouter({ registry });

  const response = await router.route(
    '  !despesa 20,50 23/12/2026 açaí com granola  ',
  );

  assert.equal(
    response,
    'Despesa registrada: R$ 20,50 em 23/12/2026 - açaí com granola.',
  );
  assert.deepEqual(received, [
    {
      type: 'expense',
      amount: '20.50',
      occurredOn: '2026-12-23',
      description: 'açaí com granola',
    },
  ]);
});

test('encaminha comando de despesa sem argumentos para erro de validação', async () => {
  let persisted = false;
  const registry = createCommandRegistry([
    createExpenseCommandStub(async () => {
      persisted = true;
    }),
  ]);
  const router = createCommandRouter({ registry });

  assert.equal(
    await router.route('!despesa'),
    'Erro: valor inválido. Informe um número positivo com até duas casas decimais.',
  );
  assert.equal(persisted, false);
});

test('ignora mensagens comuns e responde a comando desconhecido', async () => {
  const registry = createCommandRegistry([
    createExpenseCommandStub(async () => {
      throw new Error('não deveria ser chamado');
    }),
  ]);
  const router = createCommandRouter({ registry });

  assert.equal(await router.route('mensagem comum'), null);
  assert.equal(await router.route(''), null);
  assert.equal(await router.route('!comandoinexistente'), 'Comando não reconhecido.');
  assert.equal(await router.route('!'), 'Comando não reconhecido.');
});

test('rejeita comandos duplicados no registro', () => {
  assert.throws(
    () =>
      createCommandRegistry([
        { name: 'despesa', execute() {} },
        { name: 'despesa', execute() {} },
      ]),
    /Comando duplicado/,
  );
});

test('extrai argumentos de despesa sem confundir descrição ausente com texto vazio', () => {
  assert.deepEqual(parseFinancialCommandArgs('20 23/12 açaí com granola'), {
    amount: '20',
    date: '23/12',
    description: 'açaí com granola',
  });
  assert.deepEqual(parseFinancialCommandArgs('20 23/12'), {
    amount: '20',
    date: '23/12',
    description: '',
  });
});
