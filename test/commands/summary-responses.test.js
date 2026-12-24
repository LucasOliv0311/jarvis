import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatInvalidFilterResponse,
  formatInvalidPeriodResponse,
  formatInvalidSummaryArgumentsResponse,
  formatSummaryQueryErrorResponse,
  formatSummaryResponse,
} from '../../src/commands/responses.js';

test('formata resumo completo com nome do mês e valores em reais', () => {
  assert.equal(
    formatSummaryResponse({
      year: 2026,
      month: 12,
      income: '1500.00',
      expense: '600.00',
      balance: '900.00',
      filter: null,
    }),
    'Resumo de dezembro/2026:\nGanhos: R$ 1.500,00\nDespesas: R$ 600,00\nSaldo: R$ 900,00',
  );
});

test('formata uma única linha para cada filtro', () => {
  assert.equal(
    formatSummaryResponse({
      year: 2026,
      month: 1,
      income: '100.00',
      expense: '40.00',
      balance: '60.00',
      filter: 'ganho',
    }),
    'Resumo de janeiro/2026:\nGanhos: R$ 100,00',
  );
  assert.equal(
    formatSummaryResponse({
      year: 2026,
      month: 1,
      income: '100.00',
      expense: '40.00',
      balance: '60.00',
      filter: 'despesa',
    }),
    'Resumo de janeiro/2026:\nDespesas: R$ 40,00',
  );
  assert.equal(
    formatSummaryResponse({
      year: 2026,
      month: 1,
      income: '100.00',
      expense: '40.00',
      balance: '60.00',
      filter: 'saldo',
    }),
    'Resumo de janeiro/2026:\nSaldo: R$ 60,00',
  );
});

test('formata totais zerados', () => {
  assert.equal(
    formatSummaryResponse({
      year: 2025,
      month: 1,
      income: '0.00',
      expense: '0.00',
      balance: '0.00',
      filter: null,
    }),
    'Resumo de janeiro/2025:\nGanhos: R$ 0,00\nDespesas: R$ 0,00\nSaldo: R$ 0,00',
  );
});

test('formata erros específicos do resumo', () => {
  assert.equal(formatInvalidPeriodResponse(), 'Erro: período inválido. Use MM/AAAA.');
  assert.equal(formatInvalidFilterResponse(), 'Erro: filtro inválido. Use ganho, despesa ou saldo.');
  assert.equal(
    formatInvalidSummaryArgumentsResponse(),
    'Erro: argumentos inválidos. Use !resumo [MM/AAAA] [ganho|despesa|saldo].',
  );
  assert.equal(
    formatSummaryQueryErrorResponse(),
    'Erro: não foi possível consultar o resumo. Tente novamente.',
  );
});
