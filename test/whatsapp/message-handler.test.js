import assert from 'node:assert/strict';
import test from 'node:test';
import { createMessageHandler } from '../../src/whatsapp/message-handler.js';

const OWNER = '5511999999999@c.us';
const OTHER = '5511888888888@c.us';

function createContext({
  messageOverrides = {},
  accessPolicies = {},
  authenticatedAccountId = OWNER,
  routerResponse = 'Resposta do comando',
} = {}) {
  const routedTexts = [];
  const replies = [];
  const router = {
    async route(text) {
      routedTexts.push(text);
      return routerResponse;
    },
  };
  const message = {
    fromMe: true,
    from: OWNER,
    to: OWNER,
    body: '!despesa 20 23/12/2026 açaí',
    async reply(response) {
      replies.push(response);
    },
    ...messageOverrides,
  };
  const handler = createMessageHandler({
    router,
    ownerWhatsAppId: OWNER,
    getAuthenticatedAccountId: () => authenticatedAccountId,
    accessPolicies,
  });

  return { handler, message, routedTexts, replies };
}

test('processa comando do dono na conversa consigo mesmo e responde na mesma conversa', async () => {
  const { handler, message, routedTexts, replies } = createContext();

  await handler(message);

  assert.deepEqual(routedTexts, ['!despesa 20 23/12/2026 açaí']);
  assert.deepEqual(replies, ['Resposta do comando']);
});

test('ignora silenciosamente comando de outro remetente sem chamar o roteador', async () => {
  const { handler, message, routedTexts, replies } = createContext({
    messageOverrides: {
      fromMe: false,
      from: OTHER,
      author: OTHER,
    },
  });

  await handler(message);

  assert.deepEqual(routedTexts, []);
  assert.deepEqual(replies, []);
});

test('ignora silenciosamente comando fora da conversa consigo mesmo', async () => {
  const { handler, message, routedTexts, replies } = createContext({
    messageOverrides: {
      fromMe: true,
      from: OWNER,
      to: OTHER,
    },
  });

  await handler(message);

  assert.deepEqual(routedTexts, []);
  assert.deepEqual(replies, []);
});

test('ignora mensagens comuns sem acionar o roteador', async () => {
  const { handler, message, routedTexts, replies } = createContext({
    messageOverrides: { body: 'apenas uma mensagem comum' },
  });

  await handler(message);

  assert.deepEqual(routedTexts, []);
  assert.deepEqual(replies, []);
});

test('não aciona o roteador quando a conta autenticada não corresponde ao dono', async () => {
  const { handler, message, routedTexts, replies } = createContext({
    authenticatedAccountId: OTHER,
  });

  await handler(message);

  assert.deepEqual(routedTexts, []);
  assert.deepEqual(replies, []);
});

test('respeita exceção explícita de acesso por comando', async () => {
  const { handler, message, routedTexts, replies } = createContext({
    messageOverrides: {
      fromMe: false,
      from: OTHER,
      author: OTHER,
      body: '!publico argumento',
    },
    accessPolicies: {
      publico: { ownerOnly: false, selfChatOnly: false },
    },
  });

  await handler(message);

  assert.deepEqual(routedTexts, ['!publico argumento']);
  assert.deepEqual(replies, ['Resposta do comando']);
});

test('não envia resposta quando o roteador retorna null', async () => {
  const { handler, message, replies } = createContext({
    routerResponse: null,
  });

  await handler(message);

  assert.deepEqual(replies, []);
});
