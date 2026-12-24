import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isMessageAuthorized,
  resolveAccessPolicy,
} from '../../src/whatsapp/access-policy.js';

const OWNER = '5511999999999@c.us';
const OWNER_LID = '60060940107990@lid';
const OTHER = '5511888888888@c.us';
const OTHER_LID = '275604343631999@lid';

function createMessage(overrides = {}) {
  return {
    fromMe: true,
    from: OWNER,
    to: OWNER,
    author: undefined,
    ...overrides,
  };
}

test('permite o dono na conversa consigo mesmo por padrão', () => {
  assert.equal(
    isMessageAuthorized({
      message: createMessage(),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OWNER,
    }),
    true,
  );

  assert.equal(
    isMessageAuthorized({
      message: createMessage({
        fromMe: true,
        from: OWNER,
        to: OWNER_LID,
        author: OWNER_LID,
      }),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountIds: [OWNER, OWNER_LID],
    }),
    true,
  );

  assert.equal(
    isMessageAuthorized({
      message: { fromMe: false, from: OWNER, to: OWNER },
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OWNER,
    }),
    true,
  );
});

test('rejeita destinatário LID de outra conta', () => {
  assert.equal(
    isMessageAuthorized({
      message: createMessage({
        fromMe: true,
        from: OWNER,
        to: OTHER_LID,
        author: OTHER_LID,
      }),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountIds: [OWNER, OWNER_LID],
    }),
    false,
  );
});

test('ignora mensagens de outros remetentes', () => {
  assert.equal(
    isMessageAuthorized({
      message: createMessage({
        fromMe: false,
        from: OTHER,
        to: OWNER,
        author: OTHER,
      }),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OWNER,
    }),
    false,
  );
});

test('ignora mensagens fora da conversa consigo mesmo', () => {
  assert.equal(
    isMessageAuthorized({
      message: createMessage({
        fromMe: true,
        from: OWNER,
        to: OTHER,
      }),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OWNER,
    }),
    false,
  );

  assert.equal(
    isMessageAuthorized({
      message: createMessage({
        fromMe: false,
        from: 'grupo@g.us',
        author: OTHER,
        to: OWNER,
      }),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OWNER,
    }),
    false,
  );
});

test('falha fechado quando o dono ou a conta autenticada não conferem', () => {
  assert.equal(
    isMessageAuthorized({
      message: createMessage(),
      commandName: 'despesa',
      ownerWhatsAppId: '',
      authenticatedAccountId: OWNER,
    }),
    false,
  );

  assert.equal(
    isMessageAuthorized({
      message: createMessage(),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OTHER,
    }),
    false,
  );

  assert.equal(
    isMessageAuthorized({
      message: createMessage(),
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: null,
    }),
    false,
  );
});

test('aplica política padrão restrita a cada comando e respeita exceções explícitas', () => {
  const accessPolicies = {
    publico: { ownerOnly: false, selfChatOnly: false },
  };
  const otherMessage = createMessage({
    fromMe: false,
    from: OTHER,
    to: OWNER,
    author: OTHER,
  });

  assert.equal(
    isMessageAuthorized({
      message: otherMessage,
      commandName: 'despesa',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OWNER,
      accessPolicies,
    }),
    false,
  );

  assert.equal(
    isMessageAuthorized({
      message: otherMessage,
      commandName: 'publico',
      ownerWhatsAppId: OWNER,
      authenticatedAccountId: OWNER,
      accessPolicies,
    }),
    true,
  );

  assert.deepEqual(resolveAccessPolicy('despesa', accessPolicies), {
    ownerOnly: true,
    selfChatOnly: true,
  });
  assert.deepEqual(resolveAccessPolicy('publico', accessPolicies), {
    ownerOnly: false,
    selfChatOnly: false,
  });
});

test('valores inválidos de política mantêm a restrição padrão', () => {
  assert.deepEqual(
    resolveAccessPolicy('comando', {
      comando: { ownerOnly: 'false', selfChatOnly: 0 },
    }),
    { ownerOnly: true, selfChatOnly: true },
  );
});
