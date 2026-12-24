import { parseCommand } from '../commands/parser.js';
import { isMessageAuthorized } from './access-policy.js';

export function createMessageHandler({
  router,
  ownerWhatsAppId,
  getAuthenticatedAccountId,
  getAuthenticatedAccountIds,
  accessPolicies = {},
}) {
  return async function handleMessage(message) {
    const text = message?.body;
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
      await message.reply(response);
    }
  };
}
