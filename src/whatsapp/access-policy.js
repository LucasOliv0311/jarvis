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

function normalizeAccountIds(accountIds) {
  const values = Array.isArray(accountIds) ? accountIds : [accountIds];
  return new Set(
    values.filter((id) => typeof id === 'string' && id.length > 0),
  );
}

export function isMessageAuthorized({
  message,
  commandName = '',
  ownerWhatsAppId,
  authenticatedAccountId,
  authenticatedAccountIds,
  accessPolicies = {},
}) {
  if (!message || !ownerWhatsAppId) {
    return false;
  }

  const ownAccountIds = normalizeAccountIds(
    authenticatedAccountIds ?? authenticatedAccountId,
  );

  if (ownAccountIds.size === 0 || !ownAccountIds.has(ownerWhatsAppId)) {
    return false;
  }

  const policy = resolveAccessPolicy(commandName, accessPolicies);
  const fromMe = Boolean(message.fromMe);
  const senderId = fromMe
    ? ownerWhatsAppId
    : message.author || message.from;
  const chatId = fromMe ? message.to : message.from;

  if (policy.ownerOnly && !ownAccountIds.has(senderId)) {
    return false;
  }

  if (policy.selfChatOnly && !ownAccountIds.has(chatId)) {
    return false;
  }

  return true;
}
