import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../../src/config/index.js';

const validEnv = {
  PGHOST: 'localhost',
  PGPORT: '5432',
  PGUSER: 'postgres',
  PGPASSWORD: 'segredo',
  PGDATABASE: 'jarvis',
  OWNER_WHATSAPP_ID: '5511999999999@c.us',
  BOT_TIMEZONE: 'America/Sao_Paulo',
  WHATSAPP_SESSION_PATH: '.sessao-teste',
};

test('carrega configuração válida', () => {
  assert.deepEqual(loadConfig(validEnv), {
    db: {
      host: 'localhost',
      port: 5432,
      user: 'postgres',
      password: 'segredo',
      database: 'jarvis',
    },
    ownerWhatsAppId: '5511999999999@c.us',
    botTimezone: 'America/Sao_Paulo',
    whatsappSessionPath: '.sessao-teste',
    whatsappHeadless: true,
  });
});

test('aceita OWNER_WHATSAPP_ID no formato LID e remove espaços externos', () => {
  const config = loadConfig({
    ...validEnv,
    OWNER_WHATSAPP_ID: ' 123456789012345@lid ',
  });

  assert.equal(config.ownerWhatsAppId, '123456789012345@lid');
});

test('falha fechado quando OWNER_WHATSAPP_ID está ausente ou inválido', () => {
  for (const ownerId of [
    undefined,
    '',
    '   ',
    'abc',
    '12345',
    '5511999999999@x',
    '5511999999999@c.us extra',
    '5511@c.us',
    '@c.us',
    '5511999999999@c.us.br',
  ]) {
    assert.throws(
      () => loadConfig({ ...validEnv, OWNER_WHATSAPP_ID: ownerId }),
      /OWNER_WHATSAPP_ID/,
      `OWNER_WHATSAPP_ID deveria ser rejeitado: ${String(ownerId)}`,
    );
  }
});

test('habilita Chrome visível quando WHATSAPP_HEADLESS=false', () => {
  const config = loadConfig({
    ...validEnv,
    WHATSAPP_HEADLESS: 'false',
  });

  assert.equal(config.whatsappHeadless, false);
});

test('aplica padrões quando configurações opcionais estão ausentes', () => {
  const config = loadConfig({
    OWNER_WHATSAPP_ID: '5511999999999@c.us',
  });

  assert.deepEqual(config.db, {
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'jarvis',
  });
  assert.equal(config.whatsappSessionPath, '.wwebjs_auth');
  assert.equal(config.whatsappHeadless, true);
  assert.ok(config.botTimezone);
  assert.doesNotThrow(
    () => new Intl.DateTimeFormat('en-US', { timeZone: config.botTimezone }),
  );
});

test('rejeita porta, banco e fuso inválidos', () => {
  assert.throws(
    () => loadConfig({ ...validEnv, PGPORT: '70000' }),
    /PGPORT/,
  );
  assert.throws(
    () => loadConfig({ ...validEnv, PGPORT: 'não-numérica' }),
    /PGPORT/,
  );
  assert.equal(
    loadConfig({ ...validEnv, PGDATABASE: '   ' }).db.database,
    'jarvis',
  );
  assert.throws(
    () => loadConfig({ ...validEnv, BOT_TIMEZONE: 'Fuso/Inexistente' }),
    /BOT_TIMEZONE/,
  );
});
