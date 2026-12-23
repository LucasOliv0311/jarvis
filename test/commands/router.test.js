import assert from 'node:assert/strict';
import test from 'node:test';
import { createExpenseCommand, parseExpenseArguments } from '../../src/commands/expense-command.js';
import { createCommandRegistry } from '../../src/commands/registry.js';
import { createCommandRouter } from '../../src/commands/router.js';

test('encaminha comando de despesa com argumentos e descrição de múltiplas palavras', async () => {
  const received = [];
  const registry = createCommandRegistry([
    createExpenseCommand({
      async recordExpense(args) {
        received.push(args);
        return 'despesa recebida';
      },
    }),
  ]);
  const router = createCommandRouter({ registry });

  const response = await router.route(
    '  !despesa 20,50 23/12/2026 açaí com granola  ',
  );

  assert.equal(response, 'despesa recebida');
  assert.deepEqual(received, [
    {
      amount: '20,50',
      date: '23/12/2026',
      description: 'açaí com granola',
    },
  ]);
});

test('encaminha comando de despesa sem argumentos', async () => {
  const received = [];
  const registry = createCommandRegistry([
    createExpenseCommand({
      async recordExpense(args) {
        received.push(args);
        return 'args inválidos';
      },
    }),
  ]);
  const router = createCommandRouter({ registry });

  assert.equal(await router.route('!despesa'), 'args inválidos');
  assert.deepEqual(received, [
    { amount: '', date: '', description: '' },
  ]);
});

test('ignora mensagens comuns e responde a comando desconhecido', async () => {
  const registry = createCommandRegistry([
    createExpenseCommand({
      async recordExpense() {
        throw new Error('não deveria ser chamado');
      },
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
  assert.deepEqual(parseExpenseArguments('20 23/12 açaí com granola'), {
    amount: '20',
    date: '23/12',
    description: 'açaí com granola',
  });
  assert.deepEqual(parseExpenseArguments('20 23/12'), {
    amount: '20',
    date: '23/12',
    description: '',
  });
});
