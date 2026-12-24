import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseReminderArguments,
  validateReminderSchedule,
  zonedLocalTimeToUtc,
} from '../../src/reminders/parser.js';

const NOW = new Date('2026-12-23T12:00:00.000Z');

test('interpreta lembrete com hora e ano explícitos', () => {
  assert.deepEqual(
    parseReminderArguments('25/12/2026 14:30 enviar relatório', {
      now: NOW,
      timeZone: 'America/Sao_Paulo',
    }),
    {
      ok: true,
      reminder: {
        day: 25,
        month: 12,
        year: 2026,
        hour: 14,
        minute: 30,
        message: 'enviar relatório',
      },
    },
  );
});

test('usa ano atual e hora padrão 09:00 quando omitidos', () => {
  assert.deepEqual(
    parseReminderArguments('25/12 natal', {
      now: NOW,
      timeZone: 'America/Sao_Paulo',
    }),
    {
      ok: true,
      reminder: {
        day: 25,
        month: 12,
        year: 2026,
        hour: 9,
        minute: 0,
        message: 'natal',
      },
    },
  );
});

test('rejeita data, hora e mensagem inválidas', () => {
  assert.deepEqual(
    parseReminderArguments('31/02/2026 09:00 mensagem', { now: NOW, timeZone: 'UTC' }),
    { ok: false, error: 'INVALID_DATE' },
  );
  assert.deepEqual(
    parseReminderArguments('25/12/2026 25:00 mensagem', { now: NOW, timeZone: 'UTC' }),
    { ok: false, error: 'INVALID_TIME' },
  );
  assert.deepEqual(
    parseReminderArguments('25/12/2026', { now: NOW, timeZone: 'UTC' }),
    { ok: false, error: 'MISSING_MESSAGE' },
  );
});

test('converte hora local para UTC no fuso configurado', () => {
  const saoPaulo = zonedLocalTimeToUtc(
    { year: 2026, month: 12, day: 25, hour: 9, minute: 0 },
    'America/Sao_Paulo',
  );
  assert.equal(saoPaulo.toISOString(), '2026-12-25T12:00:00.000Z');

  const utc = zonedLocalTimeToUtc(
    { year: 2026, month: 12, day: 25, hour: 9, minute: 0 },
    'UTC',
  );
  assert.equal(utc.toISOString(), '2026-12-25T09:00:00.000Z');
});

test('rejeita horário anterior ao relógio atual no fuso', () => {
  const parsed = parseReminderArguments('23/12/2026 10:30 teste', {
    now: new Date('2026-12-23T14:00:00Z'),
    timeZone: 'America/Sao_Paulo',
  });

  assert.deepEqual(
    validateReminderSchedule(parsed.reminder, {
      now: new Date('2026-12-23T14:00:00Z'),
      timeZone: 'America/Sao_Paulo',
    }),
    { ok: false, error: 'PAST_SCHEDULE' },
  );

  assert.equal(
    validateReminderSchedule(
      parseReminderArguments('23/12/2026 11:30 teste', {
        now: new Date('2026-12-23T13:30:00Z'),
        timeZone: 'America/Sao_Paulo',
      }).reminder,
      {
        now: new Date('2026-12-23T13:30:00Z'),
        timeZone: 'America/Sao_Paulo',
      },
    ).ok,
    true,
  );
});

test('usa ano atual no fuso na virada de ano', () => {
  const now = new Date('2027-01-01T02:30:00Z');
  assert.deepEqual(
    parseReminderArguments('31/12 natal', {
      now,
      timeZone: 'America/Sao_Paulo',
    }).reminder,
    { day: 31, month: 12, year: 2026, hour: 9, minute: 0, message: 'natal' },
  );
});
