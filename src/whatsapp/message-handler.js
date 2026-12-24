import { parseCommand } from '../commands/parser.js';
import { isMessageAuthorized } from './access-policy.js';

export function createMessageHandler({
  router,
  ownerWhatsAppId,
  getAuthenticatedAccountId,
  getAuthenticatedAccountIds,
  accessPolicies = {},
}) {
  let botReplyIds = new Set();

  return async function handleMessage(message) {
    const text = message?.body;

    if (message?.fromMe) {
      const messageId = message?.id?._serialized ?? message?.id?.$1 ?? null;
      if (messageId && botReplyIds.has(messageId)) {
        botReplyIds.delete(messageId);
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
    }
  };
}
