import assert from 'node:assert/strict';
import test from 'node:test';
import { createMessageHandler } from '../../src/whatsapp/message-handler.js';

const OWNER = '5511999999999@c.us';
const OTHER = '5511888888888@c.us';

function createContext({
  messageOverrides = {},
  accessPolicies = {},
  authenticatedAccountId = OWNER,
  authenticatedAccountIds = [OWNER],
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
    getAuthenticatedAccountIds: () => authenticatedAccountIds,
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

test('processa comando na conversa consigo mesmo identificada por LID', async () => {
  const OWNER_LID = '60060940107990@lid';
  const { handler, message, routedTexts, replies } = createContext({
    authenticatedAccountIds: [OWNER, OWNER_LID],
    messageOverrides: {
      fromMe: true,
      from: OWNER,
      to: OWNER_LID,
      author: OWNER_LID,
    },
  });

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
    authenticatedAccountIds: [OTHER],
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

test('aplica a política owner-only ao comando ajuda', async () => {
  const OWNER_LID = '60060940107990@lid';
  const { handler, message, routedTexts, replies } = createContext({
    authenticatedAccountIds: [OWNER, OWNER_LID],
    messageOverrides: {
      fromMe: true,
      from: OWNER,
      to: OWNER_LID,
      author: OWNER_LID,
      body: '!ajuda despesa',
    },
  });

  await handler(message);

  assert.deepEqual(routedTexts, ['!ajuda despesa']);
  assert.deepEqual(replies, ['Resposta do comando']);

  const thirdParty = createContext({
    messageOverrides: {
      fromMe: false,
      from: OTHER,
      to: OWNER,
      author: OTHER,
      body: '!ajuda',
    },
  });
  await thirdParty.handler(thirdParty.message);
  assert.deepEqual(thirdParty.routedTexts, []);
  assert.deepEqual(thirdParty.replies, []);
});

test('não processa respostas do próprio bot como novos comandos', async () => {
  const sent = [];
  const routedTexts = [];
  const router = {
    async route(text) {
      routedTexts.push(text);
      return '!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.';
    },
  };
  const handler = createMessageHandler({
    router,
    ownerWhatsAppId: OWNER,
    getAuthenticatedAccountIds: () => [OWNER],
  });

  await handler({
    fromMe: true,
    from: OWNER,
    to: OWNER,
    body: '!ajuda despesa',
    async reply(response) {
      sent.push(response);
      return { id: { _serialized: 'reply-id' } };
    },
  });

  assert.deepEqual(routedTexts, ['!ajuda despesa']);
  assert.deepEqual(sent, ['!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.']);

  await handler({
    fromMe: true,
    from: OWNER,
    to: OWNER,
    id: { _serialized: 'reply-id' },
    body: '!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.',
  });

  assert.deepEqual(routedTexts, ['!ajuda despesa']);
});

test('ignora corpos de ajuda enviados pelo próprio bot mesmo com sintaxe de comando', async () => {
  let routedCount = 0;
  const handler = createMessageHandler({
    router: {
      async route() {
        routedCount += 1;
        return null;
      },
    },
    ownerWhatsAppId: OWNER,
    getAuthenticatedAccountIds: () => [OWNER],
  });

  for (const body of [
    '!despesa <valor> <data> <descrição>\nRegistra uma despesa financeira.',
    '!ganho <valor> <data> <descrição>\nRegistra um ganho financeiro.',
    '!resumo [MM/AAAA] [ganho|despesa|saldo]\nMostra os totais financeiros.',
    '!ajuda [comando]\nLista os comandos ou mostra detalhes.',
  ]) {
    await handler({
      fromMe: true,
      from: OWNER,
      to: OWNER,
      body,
    });
  }

  assert.equal(routedCount, 0);
});

test('não envia resposta quando o roteador retorna null', async () => {
  const { handler, message, replies } = createContext({
    routerResponse: null,
  });

  await handler(message);

  assert.deepEqual(replies, []);
});
