import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatReminderCreatedResponse,
  formatReminderInvalidArgumentsResponse,
  formatReminderInvalidDateResponse,
  formatReminderInvalidTimeResponse,
  formatReminderMissingMessageResponse,
  formatReminderPastScheduleResponse,
} from '../../src/commands/responses.js';

test('formata criação de lembrete com ID, data, hora e mensagem', () => {
  assert.equal(
    formatReminderCreatedResponse({
      id: 1,
      date: '25/12/2026',
      time: '09:00',
      message: 'natal',
    }),
    'Lembrete criado #1 para 25/12/2026 às 09:00 - natal.',
  );
});

test('formata erros específicos de lembrete', () => {
  assert.equal(formatReminderInvalidDateResponse(), 'Erro: data inválida. Use DD/MM ou DD/MM/AAAA.');
  assert.equal(formatReminderInvalidTimeResponse(), 'Erro: hora inválida. Use HH:MM.');
  assert.equal(formatReminderMissingMessageResponse(), 'Erro: informe a mensagem do lembrete.');
  assert.equal(
    formatReminderPastScheduleResponse(),
    'Erro: o lembrete precisa ser agendado para uma data/hora futura.',
  );
  assert.equal(
    formatReminderInvalidArgumentsResponse(),
    'Erro: argumentos inválidos. Use !lembrete <DD/MM|DD/MM/AAAA> [HH:MM] <mensagem>.',
  );
});
