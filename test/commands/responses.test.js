import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatPersistenceErrorResponse,
  formatSuccessResponse,
  formatUnknownCommandResponse,
  formatValidationErrorResponse,
} from '../../src/commands/responses.js';

test('formata resposta padronizada de sucesso para despesa e ganho', () => {
  assert.equal(
    formatSuccessResponse({
      type: 'expense',
      amount: '20.50',
      occurred_on: '2026-12-23',
      description: 'açaí com granola',
    }),
    'Despesa registrada: R$ 20,50 em 23/12/2026 - açaí com granola.',
  );

  assert.equal(
    formatSuccessResponse({
      type: 'income',
      amount: '300.00',
      occurred_on: '2026-12-23',
      description: 'salário',
    }),
    'Ganho registrado: R$ 300,00 em 23/12/2026 - salário.',
  );
});

test('formata respostas padronizadas para cada erro de validação', () => {
  assert.equal(
    formatValidationErrorResponse('INVALID_AMOUNT'),
    'Erro: valor inválido. Informe um número positivo com até duas casas decimais.',
  );
  assert.equal(
    formatValidationErrorResponse('INVALID_DATE'),
    'Erro: data inválida. Use DD/MM ou DD/MM/AAAA.',
  );
  assert.equal(
    formatValidationErrorResponse('MISSING_DESCRIPTION'),
    'Erro: informe uma descrição para o registro.',
  );
  assert.equal(
    formatValidationErrorResponse('DESCONHECIDO'),
    'Erro: argumentos inválidos.',
  );
});

test('formata respostas padronizadas de comando desconhecido e falha de persistência', () => {
  assert.equal(formatUnknownCommandResponse(), 'Comando não reconhecido.');
  assert.equal(
    formatPersistenceErrorResponse(),
    'Erro: não foi possível salvar o registro. Tente novamente.',
  );
});
