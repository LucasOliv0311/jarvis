import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeAmount,
  normalizeDate,
  parseFinancialArguments,
} from '../../src/finance/validation.js';

test('normaliza valores monetários positivos inteiros e decimais', () => {
  assert.equal(normalizeAmount('20'), '20.00');
  assert.equal(normalizeAmount('20.5'), '20.50');
  assert.equal(normalizeAmount('20,50'), '20.50');
  assert.equal(normalizeAmount('0,01'), '0.01');
  assert.equal(normalizeAmount('00012,3'), '12.30');
  assert.equal(normalizeAmount('999999999999.99'), '999999999999.99');
});

test('rejeita valores zero, negativos, não numéricos e formatos inválidos', () => {
  for (const value of [
    '',
    '0',
    '0,00',
    '-1',
    '+1',
    'abc',
    '1.234',
    '1,234',
    '1.234,56',
    '20.',
    '.50',
    '9999999999999',
  ]) {
    assert.equal(normalizeAmount(value), null, `valor deveria ser inválido: ${value}`);
  }
});

test('normaliza datas válidas com ano explícito e valida calendário', () => {
  assert.equal(normalizeDate('23/12/2026'), '2026-12-23');
  assert.equal(normalizeDate('29/02/2024'), '2024-02-29');
  assert.equal(normalizeDate('1/1/2026'), '2026-01-01');

  assert.equal(normalizeDate('29/02/2025'), null);
  assert.equal(normalizeDate('31/04/2026'), null);
  assert.equal(normalizeDate('32/13/2026'), null);
  assert.equal(normalizeDate('00/01/2026'), null);
  assert.equal(normalizeDate('23/12/26'), null);
  assert.equal(normalizeDate('2026-12-23'), null);
  assert.equal(normalizeDate(''), null);
});

test('usa o ano corrente no fuso configurado quando o ano é omitido', () => {
  assert.equal(
    normalizeDate('23/12', { timeZone: 'America/Sao_Paulo' }),
    `${new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric' }).format(new Date())}-12-23`,
  );
});

test('respeita a virada de ano no fuso configurado', () => {
  const now = new Date('2027-01-01T02:30:00Z');

  assert.equal(
    normalizeDate('31/12', { timeZone: 'America/Sao_Paulo', now }),
    '2026-12-31',
  );
  assert.equal(
    normalizeDate('01/01', { timeZone: 'Asia/Tokyo', now }),
    '2027-01-01',
  );
  assert.equal(
    normalizeDate('31/12', { timeZone: 'UTC', now }),
    '2027-12-31',
  );
});

test('valida e normaliza argumentos financeiros completos', () => {
  assert.deepEqual(
    parseFinancialArguments(
      {
        amount: '20,5',
        date: '23/12/2026',
        description: '  açaí com granola  ',
      },
      { timeZone: 'America/Sao_Paulo' },
    ),
    {
      ok: true,
      record: {
        amount: '20.50',
        occurredOn: '2026-12-23',
        description: 'açaí com granola',
      },
    },
  );

  assert.deepEqual(
    parseFinancialArguments({ amount: '20', date: '23/12', description: 'açaí' }, {
      timeZone: 'UTC',
      now: new Date('2026-12-23T12:00:00Z'),
    }),
    {
      ok: true,
      record: {
        amount: '20.00',
        occurredOn: '2026-12-23',
        description: 'açaí',
      },
    },
  );

  assert.deepEqual(
    parseFinancialArguments({ amount: '0', date: '23/12/2026', description: 'açaí' }),
    { ok: false, error: 'INVALID_AMOUNT' },
  );
  assert.deepEqual(
    parseFinancialArguments({ amount: '20', date: '31/02/2026', description: 'açaí' }),
    { ok: false, error: 'INVALID_DATE' },
  );
  assert.deepEqual(
    parseFinancialArguments({ amount: '20', date: '23/12/2026', description: '   ' }),
    { ok: false, error: 'MISSING_DESCRIPTION' },
  );
});
