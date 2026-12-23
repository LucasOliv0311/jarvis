const DEFAULT_OWNER_ONLY = true;
const DEFAULT_SELF_CHAT_ONLY = true;

export function resolveAccessPolicy(commandName, accessPolicies = {}) {
  const configured = accessPolicies?.[commandName] ?? {};

  return {
    ownerOnly:
      configured.ownerOnly === false ? false : DEFAULT_OWNER_ONLY,
    selfChatOnly:
      configured.selfChatOnly === false ? false : DEFAULT_SELF_CHAT_ONLY,
  };
}

export function isMessageAuthorized({
  message,
  commandName = '',
  ownerWhatsAppId,
  authenticatedAccountId,
  accessPolicies = {},
}) {
  if (!message || !ownerWhatsAppId || !authenticatedAccountId) {
    return false;
  }

  if (authenticatedAccountId !== ownerWhatsAppId) {
    return false;
  }

  const policy = resolveAccessPolicy(commandName, accessPolicies);
  const fromMe = Boolean(message.fromMe);
  const senderId = fromMe
    ? authenticatedAccountId
    : message.author || message.from;
  const chatId = fromMe ? message.to : message.from;

  if (policy.ownerOnly && senderId !== ownerWhatsAppId) {
    return false;
  }

  if (policy.selfChatOnly && chatId !== ownerWhatsAppId) {
    return false;
  }

  return true;
}
