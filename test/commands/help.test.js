import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COMMAND_HELP,
  findCommandHelp,
  formatCommandHelpDetails,
  formatCommandHelpList,
  normalizeHelpCommandName,
} from '../../src/commands/help.js';
import {
  formatHelpArgumentsErrorResponse,
  formatHelpCommandDetails,
  formatHelpCommandList,
  formatHelpCommandNotFoundResponse,
} from '../../src/commands/responses.js';

test('catálogo contém todos os comandos disponíveis', () => {
  assert.deepEqual(
    COMMAND_HELP.map((command) => command.name),
    ['despesa', 'ganho', 'resumo', 'ajuda', 'lembrete', 'lembretes', 'cancelarlembrete'],
  );

  const list = formatCommandHelpList();
  assert.match(list, /^Comandos disponíveis:/);
  assert.match(list, /!despesa - Registra uma despesa financeira\./);
  assert.match(list, /!ganho - Registra um ganho financeiro\./);
  assert.match(list, /!resumo - Mostra os totais financeiros de um mês, com filtro opcional\./);
  assert.match(list, /!ajuda - Lista os comandos ou mostra detalhes de um comando específico\./);
});

test('normaliza nomes da ajuda e encontra detalhes', () => {
  assert.equal(normalizeHelpCommandName(' DESPESA '), 'despesa');
  assert.equal(normalizeHelpCommandName('RÉSUMO'), 'resumo');
  assert.equal(normalizeHelpCommandName('AJUDA'), 'ajuda');
  assert.equal(findCommandHelp('despesa')?.syntax, '!despesa <valor> <data> <descrição>');
  assert.equal(findCommandHelp('AJUDÁ')?.name, 'ajuda');
  assert.equal(findCommandHelp('inexistente'), null);
});

test('formata ajuda geral e detalhes em português', () => {
  const lines = COMMAND_HELP.map(
    (command) => `!${command.name} - ${command.description}`,
  );
  assert.equal(
    formatHelpCommandList(lines),
    `Comandos disponíveis:\n${lines.join('\n')}`,
  );

  const expense = findCommandHelp('despesa');
  assert.equal(
    formatHelpCommandDetails(expense),
    '!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.',
  );
  assert.equal(
    formatCommandHelpDetails(expense),
    '!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.',
  );
});

test('formata erros da ajuda sem vazamento interno', () => {
  assert.equal(
    formatHelpCommandNotFoundResponse('inexistente'),
    "Erro: comando 'inexistente' não encontrado. Use !ajuda para listar os comandos.",
  );
  assert.equal(
    formatHelpArgumentsErrorResponse(),
    'Erro: argumentos inválidos. Use !ajuda [comando].',
  );
});
