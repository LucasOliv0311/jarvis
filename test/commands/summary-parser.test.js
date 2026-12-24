import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getMonthName,
  parseSummaryArguments,
  resolveSummaryPeriod,
  validateSummaryFilter,
  validateSummaryPeriod,
} from '../../src/commands/summary-parser.js';

const NOW = new Date('2026-12-23T12:00:00.000Z');

test('interpreta resumo sem argumentos, com período e com filtro', () => {
  assert.deepEqual(parseSummaryArguments('', { now: NOW }), {
    ok: true,
    period: null,
    filter: null,
  });
  assert.deepEqual(parseSummaryArguments('12/2026'), {
    ok: true,
    period: '12/2026',
    filter: null,
  });
  assert.deepEqual(parseSummaryArguments('12/2026 ganho'), {
    ok: true,
    period: '12/2026',
    filter: 'ganho',
  });
  assert.deepEqual(parseSummaryArguments('despesa'), {
    ok: true,
    period: null,
    filter: 'despesa',
  });
  assert.deepEqual(parseSummaryArguments('SALDO'), {
    ok: true,
    period: null,
    filter: 'saldo',
  });
});

test('rejeita argumentos extras e combinações ambíguas', () => {
  assert.deepEqual(parseSummaryArguments('12/2026 ganho extra'), {
    ok: false,
    error: 'INVALID_ARGUMENTS',
  });
  assert.deepEqual(parseSummaryArguments('ganho 12/2026'), {
    ok: false,
    error: 'INVALID_ARGUMENTS',
  });
});

test('resolve o mês atual no fuso e valida período MM/AAAA', () => {
  assert.deepEqual(resolveSummaryPeriod(null, {
    now: NOW,
    timeZone: 'America/Sao_Paulo',
  }), { year: 2026, month: 12 });
  assert.deepEqual(resolveSummaryPeriod('1/2026'), {
    year: 2026,
    month: 1,
  });
  assert.equal(resolveSummaryPeriod('13/2026'), null);
  assert.equal(resolveSummaryPeriod('12/0000'), null);
  assert.equal(resolveSummaryPeriod('dezembro/2026'), null);
});

test('valida período MM/AAAA e meses inexistentes', () => {
  assert.deepEqual(validateSummaryPeriod('12/2026'), {
    ok: true,
    period: { month: 12, year: 2026 },
  });
  assert.deepEqual(validateSummaryPeriod('1/2026'), {
    ok: true,
    period: { month: 1, year: 2026 },
  });
  assert.deepEqual(validateSummaryPeriod('01/2025'), {
    ok: true,
    period: { month: 1, year: 2025 },
  });

  for (const period of ['13/2026', '00/2026', '12/0000', 'dezembro/2026', '12/26']) {
    assert.deepEqual(validateSummaryPeriod(period), {
      ok: false,
      error: 'INVALID_PERIOD',
    });
  }
});

test('valida e normaliza os filtros permitidos', () => {
  assert.deepEqual(validateSummaryFilter(null), { ok: true, filter: null });
  assert.deepEqual(validateSummaryFilter('GANHO'), { ok: true, filter: 'ganho' });
  assert.deepEqual(validateSummaryFilter(' despesa '), { ok: true, filter: 'despesa' });
  assert.deepEqual(validateSummaryFilter('saldo'), { ok: true, filter: 'saldo' });

  for (const filter of ['lucro', 'total', 'ganhos', '']) {
    assert.deepEqual(validateSummaryFilter(filter), {
      ok: false,
      error: 'INVALID_FILTER',
    });
  }
});

test('retorna nome completo do mês', () => {
  assert.equal(getMonthName(1), 'janeiro');
  assert.equal(getMonthName(12), 'dezembro');
  assert.equal(getMonthName(13), null);
});
