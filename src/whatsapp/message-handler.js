import { parseCommand } from '../commands/parser.js';
import { isMessageAuthorized } from './access-policy.js';

export function createMessageHandler({
  router,
  ownerWhatsAppId,
  getAuthenticatedAccountId,
  getAuthenticatedAccountIds,
  accessPolicies = {},
}) {
  const botReplyIds = new Set();
  const botResponseBodies = new Set();
  let ignoreNextFromMeWithText = false;

  return async function handleMessage(message) {
    const text = message?.body;

    if (message?.fromMe) {
      const messageId = message?.id?._serialized ?? message?.id?.$1 ?? null;
      const quotedMessageId =
        message?.quotedMsg?.id?._serialized ??
        message?.quotedMsg?.id?.$1 ??
        message?.quotedMsgKey?._serialized ??
        message?.quotedMsgKey?.$1 ??
        null;

      if (quotedMessageId && botReplyIds.has(quotedMessageId)) {
        return;
      }

      if (ignoreNextFromMeWithText) {
        ignoreNextFromMeWithText = false;
        if (typeof text === 'string' && text.trim()) {
          return;
        }
      }
      if (messageId && botReplyIds.has(messageId)) {
        botReplyIds.delete(messageId);
        return;
      }

      if (typeof text === 'string' && botResponseBodies.has(text)) {
        return;
      }

      if (
        typeof text === 'string' &&
        /^!despesa <valor> <data> <descrição>/u.test(text)
      ) {
        return;
      }

      if (
        typeof text === 'string' &&
        /^!resumo \[MM\/AAAA\]/u.test(text)
      ) {
        return;
      }

      if (
        typeof text === 'string' &&
        /^!ganho <valor> <data> <descrição>/u.test(text)
      ) {
        return;
      }

      if (
        typeof text === 'string' &&
        /^!ajuda \[comando\]/u.test(text)
      ) {
        return;
      }

      if (typeof text === 'string' && text.includes('\n') && !text.trim().startsWith('!')) {
        return;
      }

      if (typeof text === 'string' && !text.trim().startsWith('!') && text.trim()) {
        return;
      }
    }

    const command = parseCommand(text);
    if (!command) {
      return;
    }

    let authenticatedAccountId = null;
    let authenticatedAccountIds = null;
    try {
      authenticatedAccountId =
        typeof getAuthenticatedAccountId === 'function'
          ? getAuthenticatedAccountId()
          : getAuthenticatedAccountId;
      authenticatedAccountIds =
        typeof getAuthenticatedAccountIds === 'function'
          ? getAuthenticatedAccountIds()
          : getAuthenticatedAccountIds;
    } catch {
      authenticatedAccountId = null;
      authenticatedAccountIds = null;
    }

    if (
      !isMessageAuthorized({
        message,
        commandName: command.name,
        ownerWhatsAppId,
        authenticatedAccountId,
        authenticatedAccountIds,
        accessPolicies,
      })
    ) {
      return;
    }

    const response = await router.route(text);
    if (response) {
      const replyResult = await message.reply(response);
      const replyId = replyResult?.id?._serialized ?? replyResult?.id?.$1 ?? null;
      if (replyId) {
        botReplyIds.add(replyId);
      }
      botResponseBodies.add(response);
      ignoreNextFromMeWithText = true;
    }
  };
}
