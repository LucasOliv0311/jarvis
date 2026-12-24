import assert from 'node:assert/strict';
import test from 'node:test';
import { createFinanceCommandRegistry } from '../../src/commands/finance-registry.js';
import { createCommandRouter } from '../../src/commands/router.js';

function createRouter() {
  return createCommandRouter({
    registry: createFinanceCommandRegistry({
      pool: {
        async query() {
          throw new Error('ajuda não deve acessar o banco');
        },
      },
      timeZone: 'UTC',
    }),
  });
}

test('router encaminha ajuda geral e detalhe de comando', async () => {
  const router = createRouter();

  const general = await router.route('!ajuda');
  assert.match(general, /^Comandos disponíveis:/);
  assert.match(general, /!despesa -/);
  assert.match(general, /!ganho -/);
  assert.match(general, /!resumo -/);
  assert.match(general, /!ajuda -/);

  assert.equal(
    await router.route('!ajuda despesa'),
    '!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.',
  );
});

test('router rejeita nome desconhecido e argumentos extras', async () => {
  const router = createRouter();

  assert.equal(
    await router.route('!ajuda inexistente'),
    "Erro: comando 'inexistente' não encontrado. Use !ajuda para listar os comandos.",
  );
  assert.equal(
    await router.route('!ajuda despesa extra'),
    'Erro: argumentos inválidos. Use !ajuda [comando].',
  );
});
