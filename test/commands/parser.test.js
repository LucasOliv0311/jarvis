import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseCommand,
  splitCommandArguments,
} from '../../src/commands/parser.js';

test('reconhece comando com e sem argumentos', () => {
  assert.deepEqual(parseCommand('  !despesa 20 23/12/2026 açaí  '), {
    name: 'despesa',
    args: '20 23/12/2026 açaí',
  });
  assert.deepEqual(parseCommand('!despesa'), {
    name: 'despesa',
    args: '',
  });
});

test('normaliza o nome do comando para minúsculo e sem acentos', () => {
  assert.deepEqual(parseCommand('!DESPESA 10 01/01 teste'), {
    name: 'despesa',
    args: '10 01/01 teste',
  });
  assert.deepEqual(parseCommand('!DESPÊSA 10 01/01 teste'), {
    name: 'despesa',
    args: '10 01/01 teste',
  });
});

test('ignora mensagens comuns e entradas vazias', () => {
  assert.equal(parseCommand(''), null);
  assert.equal(parseCommand('   '), null);
  assert.equal(parseCommand('olá'), null);
  assert.equal(parseCommand(null), null);
  assert.equal(parseCommand(undefined), null);
});

test('trata marca de comando sem nome como comando não reconhecido', () => {
  assert.deepEqual(parseCommand('!'), { name: '', args: '' });
  assert.deepEqual(parseCommand('!   '), { name: '', args: '' });
  assert.deepEqual(parseCommand('! despesa 10 01/01 teste'), {
    name: '',
    args: 'despesa 10 01/01 teste',
  });
});

test('separa argumentos fixos preservando descrição com múltiplas palavras e espaços internos', () => {
  assert.deepEqual(
    splitCommandArguments('20 23/12 açaí   com granola', 2),
    {
      fixed: ['20', '23/12'],
      rest: 'açaí   com granola',
    },
  );

  assert.deepEqual(splitCommandArguments('20', 2), {
    fixed: ['20'],
    rest: '',
  });

  assert.deepEqual(splitCommandArguments('', 2), {
    fixed: [],
    rest: '',
  });
});
