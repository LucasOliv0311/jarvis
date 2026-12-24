import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createWhatsAppClient,
  resolveAuthenticatedAccountIds,
} from '../../src/whatsapp/client.js';

function createFakeClientClass() {
  const instances = [];

  class FakeClient {
    constructor(options) {
      this.options = options;
      this.listeners = new Map();
      this.initialized = false;
      this.destroyed = false;
      instances.push(this);
    }

    on(event, listener) {
      this.listeners.set(event, listener);
      return this;
    }

    emit(event, ...args) {
      return this.listeners.get(event)?.(...args);
    }

    async initialize() {
      this.initialized = true;
    }

    async destroy() {
      this.destroyed = true;
    }
  }

  return { instances, FakeClient };
}

test('configura cliente com sessão persistente e flags de execução', () => {
  const { instances, FakeClient } = createFakeClientClass();
  let authOptions;

  class FakeAuth {
    constructor(options) {
      authOptions = options;
    }
  }

  const client = createWhatsAppClient({
    sessionPath: '.sessao-teste',
    headless: false,
    ClientClass: FakeClient,
    AuthStrategyClass: FakeAuth,
    logger: { log() {}, error() {} },
  });

  assert.equal(client, instances[0]);
  assert.deepEqual(authOptions, { dataPath: '.sessao-teste' });
  assert.equal(client.options.puppeteer.headless, false);
  assert.ok(client.options.puppeteer.args.includes('--no-sandbox'));
  assert.ok(client.options.puppeteer.args.includes('--disable-setuid-sandbox'));
});

test('exibe QR no terminal quando necessário e registra eventos de conexão', () => {
  const { instances, FakeClient } = createFakeClientClass();
  const logs = [];
  const errors = [];
  const qrCalls = [];
  const client = createWhatsAppClient({
    sessionPath: '.wwebjs_auth',
    ClientClass: FakeClient,
    AuthStrategyClass: class {},
    logger: {
      log(...args) {
        logs.push(args.join(' '));
      },
      error(...args) {
        errors.push(args.join(' '));
      },
    },
    qrDisplay: {
      generate(qr, options) {
        qrCalls.push({ qr, options });
      },
    },
  });

  assert.equal(instances.length, 1);
  client.emit('qr', 'qr-conteudo');
  assert.deepEqual(qrCalls, [{ qr: 'qr-conteudo', options: { small: true } }]);

  client.emit('authenticated');
  client.emit('ready');
  client.emit('auth_failure', 'falha');
  client.emit('disconnected', 'LOGOUT');

  assert.equal(logs.length, 3);
  assert.match(logs[0], /QR code/i);
  assert.match(logs[1], /autenticada/i);
  assert.match(logs[2], /pronto/i);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /autenticação/i);
  assert.match(errors[1], /desconectado/i);
});

test('registra listener de mensagens no evento message_create e trata erro assíncrono', async () => {
  const { FakeClient } = createFakeClientClass();
  const received = [];
  const errors = [];
  const client = createWhatsAppClient({
    sessionPath: '.wwebjs_auth',
    ClientClass: FakeClient,
    AuthStrategyClass: class {},
    logger: {
      log() {},
      error(...args) {
        errors.push(args.join(' '));
      },
    },
    async onMessage(message) {
      received.push(message);
    },
  });

  assert.equal(client.listeners.has('message_create'), true);
  assert.equal(client.listeners.has('message'), false);

  await client.emit('message_create', { body: '!despesa 20 23/12 açaí' });
  assert.equal(received.length, 1);
  assert.equal(received[0].body, '!despesa 20 23/12 açaí');

  const failingClient = createWhatsAppClient({
    sessionPath: '.wwebjs_auth',
    ClientClass: FakeClient,
    AuthStrategyClass: class {},
    logger: {
      log() {},
      error(...args) {
        errors.push(args.join(' '));
      },
    },
    async onMessage() {
      throw new Error('falha no processamento');
    },
  });

  await failingClient.emit('message_create', { body: '!despesa' });
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(errors.length, 1);
  assert.match(errors[0], /falha no processamento/);
});

test('resolve os identificadores PN e LID da conta autenticada', async () => {
  const client = {
    info: { wid: { _serialized: '5511999999999@c.us' } },
    pupPage: {
      async evaluate() {
        return ['5511999999999@c.us', '60060940107990@lid'];
      },
    },
  };

  const ids = await resolveAuthenticatedAccountIds(client);

  assert.deepEqual(ids, ['5511999999999@c.us', '60060940107990@lid']);
});

test('inclui o PN configurado mesmo quando o cliente interno expõe apenas o LID', async () => {
  const client = {
    info: { wid: { $1: '60060940107990@lid' } },
    pupPage: {
      async evaluate(_fn, ownerId) {
        return ownerId === '5511932076893@c.us'
          ? ['60060940107990@lid']
          : [];
      },
    },
  };

  const ids = await resolveAuthenticatedAccountIds(
    client,
    '5511932076893@c.us',
  );

  assert.deepEqual(ids, ['60060940107990@lid', '5511932076893@c.us']);
});

test('mantém o identificador principal quando o navegador não expõe aliases', async () => {
  const client = {
    info: { wid: { $1: '5511999999999@c.us' } },
    pupPage: {
      async evaluate() {
        throw new Error('indisponível');
      },
    },
  };

  const ids = await resolveAuthenticatedAccountIds(client);

  assert.deepEqual(ids, ['5511999999999@c.us']);
});

test('expõe initialize e destroy do cliente', async () => {
  const { FakeClient } = createFakeClientClass();
  const client = createWhatsAppClient({
    sessionPath: '.wwebjs_auth',
    ClientClass: FakeClient,
    AuthStrategyClass: class {},
    logger: { log() {}, error() {} },
  });

  await client.initialize();
  assert.equal(client.initialized, true);

  await client.destroy();
  assert.equal(client.destroyed, true);
});
