const OWNER_ID_PATTERN = /^\d{5,20}@(?:c\.us|lid)$/;

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

function parsePort(rawPort) {
  const value = rawPort === undefined || rawPort === '' ? '5432' : String(rawPort).trim();
  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ConfigError('PGPORT deve ser uma porta válida entre 1 e 65535.');
  }

  return port;
}

function parseOwnerWhatsAppId(rawValue) {
  const ownerWhatsAppId = typeof rawValue === 'string' ? rawValue.trim() : '';

  if (!ownerWhatsAppId) {
    throw new ConfigError('OWNER_WHATSAPP_ID é obrigatório.');
  }

  if (!OWNER_ID_PATTERN.test(ownerWhatsAppId)) {
    throw new ConfigError(
      'OWNER_WHATSAPP_ID inválido; use o identificador da conta no formato <número>@c.us ou <número>@lid.',
    );
  }

  return ownerWhatsAppId;
}

function parseBotTimezone(rawValue) {
  const timeZone = rawValue?.trim() || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
  } catch {
    throw new ConfigError('BOT_TIMEZONE deve ser um fuso IANA válido, como America/Sao_Paulo.');
  }

  return timeZone;
}

export function loadConfig(env = process.env) {
  return {
    db: {
      host: env.PGHOST?.trim() || 'localhost',
      port: parsePort(env.PGPORT),
      user: env.PGUSER?.trim() || 'postgres',
      password: env.PGPASSWORD !== undefined ? env.PGPASSWORD : 'postgres',
      database: env.PGDATABASE?.trim() || 'jarvis',
    },
    ownerWhatsAppId: parseOwnerWhatsAppId(env.OWNER_WHATSAPP_ID),
    botTimezone: parseBotTimezone(env.BOT_TIMEZONE),
    whatsappSessionPath: env.WHATSAPP_SESSION_PATH?.trim() || '.wwebjs_auth',
    whatsappHeadless: !/^false$/i.test(env.WHATSAPP_HEADLESS?.trim() ?? 'true'),
  };
}
