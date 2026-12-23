import { parseCommand } from '../commands/parser.js';
import { isMessageAuthorized } from './access-policy.js';

export function createMessageHandler({
  router,
  ownerWhatsAppId,
  getAuthenticatedAccountId,
  accessPolicies = {},
}) {
  return async function handleMessage(message) {
    const text = message?.body;
    const command = parseCommand(text);
    if (!command) {
      return;
    }

    let authenticatedAccountId = null;
    try {
      authenticatedAccountId =
        typeof getAuthenticatedAccountId === 'function'
          ? getAuthenticatedAccountId()
          : getAuthenticatedAccountId;
    } catch {
      authenticatedAccountId = null;
    }

    if (
      !isMessageAuthorized({
        message,
        commandName: command.name,
        ownerWhatsAppId,
        authenticatedAccountId,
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
