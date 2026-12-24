import assert from 'node:assert/strict';
import test from 'node:test';
import { createSummaryCommand } from '../../src/commands/summary-command.js';

function createCommand({ summary, error = null, now = () => new Date('2026-12-23T12:00:00.000Z') }) {
  const calls = [];
  const pool = {
    async query() {
      if (error) {
        throw error;
      }
      return { rows: [] };
    },
  };

  const command = createSummaryCommand({
    pool,
    timeZone: 'America/Sao_Paulo',
    now,
    logger: { error() {} },
  });

  return {
    command,
    calls,
  };
}

test('consulta resumo completo do mês atual', async () => {
  const pool = {
    async query(_sql, values) {
      assert.deepEqual(values, ['2026-12-01', '2027-01-01']);
      return {
        rows: [{
          income: '1800.50',
          expense: '600.25',
          balance: '1200.25',
        }],
      };
    },
  };
  const command = createSummaryCommand({
    pool,
    timeZone: 'America/Sao_Paulo',
    now: () => new Date('2026-12-23T12:00:00.000Z'),
  });

  const response = await command.execute('');

  assert.equal(
    response,
    'Resumo de dezembro/2026:\nGanhos: R$ 1.800,50\nDespesas: R$ 600,25\nSaldo: R$ 1.200,25',
  );
});

test('consulta resumo filtrado por período', async () => {
  let receivedValues = null;
  const pool = {
    async query(_sql, values) {
      receivedValues = values;
      return {
        rows: [{ income: '300.00', expense: '40.00', balance: '260.00' }],
      };
    },
  };
  const command = createSummaryCommand({ pool, timeZone: 'UTC' });

  const response = await command.execute('1/2026 ganho');

  assert.deepEqual(receivedValues, ['2026-01-01', '2026-02-01']);
  assert.equal(response, 'Resumo de janeiro/2026:\nGanhos: R$ 300,00');
});

test('rejeita período, filtro e argumentos extras sem consultar o banco', async () => {
  let queryCount = 0;
  const pool = {
    async query() {
      queryCount += 1;
      return { rows: [] };
    },
  };
  const command = createSummaryCommand({ pool, timeZone: 'UTC' });

  assert.equal(await command.execute('13/2026'), 'Erro: período inválido. Use MM/AAAA.');
  assert.equal(await command.execute('12/2026 lucro'), 'Erro: filtro inválido. Use ganho, despesa ou saldo.');
  assert.equal(
    await command.execute('12/2026 ganho extra'),
    'Erro: argumentos inválidos. Use !resumo [MM/AAAA] [ganho|despesa|saldo].',
  );
  assert.equal(queryCount, 0);
});

test('retorna erro genérico sem vazamento quando o banco falha', async () => {
  const pool = {
    async query() {
      throw new Error('senha do PostgreSQL vazada');
    },
  };
  const logs = [];
  const command = createSummaryCommand({
    pool,
    timeZone: 'UTC',
    logger: { error(...args) { logs.push(args.join(' ')); } },
  });

  const response = await command.execute('12/2026 saldo');

  assert.equal(response, 'Erro: não foi possível consultar o resumo. Tente novamente.');
  assert.doesNotMatch(response, /PostgreSQL|senha/);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /senha do PostgreSQL vazada/);
});
