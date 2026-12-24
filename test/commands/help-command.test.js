import assert from 'node:assert/strict';
import test from 'node:test';
import { createHelpCommand } from '../../src/commands/help-command.js';

test('retorna ajuda geral com todos os comandos', async () => {
  const command = createHelpCommand();
  const response = await command.execute('');

  assert.match(response, /^Comandos disponíveis:/);
  assert.match(response, /!despesa -/);
  assert.match(response, /!ganho -/);
  assert.match(response, /!resumo -/);
  assert.match(response, /!ajuda -/);
});

test('retorna detalhes de um comando sem marcar ! no argumento', async () => {
  const command = createHelpCommand();

  assert.equal(
    await command.execute('despesa'),
    '!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.',
  );
  assert.equal(
    await command.execute('RESUMO'),
    '!resumo [MM/AAAA] [ganho|despesa|saldo]\nMostra os totais financeiros de um mês, com filtro opcional.',
  );
  assert.equal(
    await command.execute('AJUDÁ'),
    '!ajuda [comando]\nLista os comandos ou mostra detalhes de um comando específico.',
  );
});

test('rejeita comando desconhecido e argumentos extras', async () => {
  const command = createHelpCommand();

  assert.equal(
    await command.execute('inexistente'),
    "Erro: comando 'inexistente' não encontrado. Use !ajuda para listar os comandos.",
  );
  assert.equal(
    await command.execute('despesa extra'),
    'Erro: argumentos inválidos. Use !ajuda [comando].',
  );
});
