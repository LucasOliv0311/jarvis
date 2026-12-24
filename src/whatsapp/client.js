import whatsappWeb from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';

const { Client, LocalAuth } = whatsappWeb;

function serializeAccountId(id) {
  if (!id) {
    return null;
  }
  if (typeof id === 'string') {
    return id;
  }
  return id._serialized ?? id.$1 ?? null;
}

export async function resolveAuthenticatedAccountIds(client, ownerWhatsAppId = null) {
  const ids = new Set();
  const primaryId = serializeAccountId(client?.info?.wid);
  if (primaryId) {
    ids.add(primaryId);
  }
  if (typeof ownerWhatsAppId === 'string' && /@c\.us$/.test(ownerWhatsAppId)) {
    ids.add(ownerWhatsAppId);
  }

  try {
    if (client?.pupPage && typeof client.pupPage.evaluate === 'function') {
      const pageIds = await client.pupPage.evaluate((ownerId) => {
        const serialize = (id) => {
          if (!id) return null;
          if (typeof id === 'string') return id;
          return id._serialized ?? id.$1 ?? null;
        };

        const ids = [];
        const add = (id) => {
          const serialized = serialize(id);
          if (serialized) ids.push(serialized);
        };

        try {
          const me = window.require('WAWebUserPrefsMeUser');
          add(me.getMaybeMePnUser?.());
          add(me.getMaybeMeLidUser?.());
          add(me.getMaybeMeDevicePn?.());
          add(me.getMaybeMeDeviceLid?.());
        } catch {}

        if (ownerId?.endsWith('@c.us')) {
          try {
            const widFactory = window.require('WAWebWidFactory');
            const lidMigration = window.require('WAWebLidMigrationUtils');
            const pnWid = widFactory.createWid(ownerId);
            add(lidMigration.toLid?.(pnWid));
            add(lidMigration.toUserLid?.(pnWid));

            const apiContact = window.require('WAWebApiContact');
            add(apiContact.getAlternateUserWid?.(pnWid));
            add(apiContact.getLatestLid?.(pnWid));
          } catch {}
        }

        return ids;
      }, ownerWhatsAppId);

      for (const id of pageIds ?? []) {
        if (typeof id === 'string' && id.length > 0) {
          ids.add(id);
        }
      }
    }
  } catch {
    // Mantém o ID principal e o OWNER_WHATSAPP_ID em caso de indisponibilidade da página.
  }

  return [...ids];
}

export function createWhatsAppClient({
  sessionPath,
  headless = true,
  onMessage,
  logger = console,
  qrDisplay = qrcode,
  ClientClass = Client,
  AuthStrategyClass = LocalAuth,
}) {
  const client = new ClientClass({
    authStrategy: new AuthStrategyClass({ dataPath: sessionPath }),
    puppeteer: {
      headless,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  client.on('qr', (qr) => {
    logger.log('Escaneie o QR code abaixo com o WhatsApp da conta autorizada:');
    qrDisplay.generate(qr, { small: true });
  });

  client.on('authenticated', () => {
    logger.log('Sessão do WhatsApp autenticada.');
  });

  client.on('ready', () => {
    logger.log('Cliente WhatsApp pronto.');
  });

  client.on('auth_failure', (message) => {
    logger.error('Falha na autenticação do WhatsApp:', message);
  });

  client.on('disconnected', (reason) => {
    logger.error('Cliente WhatsApp desconectado:', reason);
  });

  if (typeof onMessage === 'function') {
    client.on('message_create', (message) => {
      Promise.resolve(onMessage(message)).catch((error) => {
        logger.error(
          `Falha ao processar mensagem do WhatsApp: ${error?.message ?? error}`,
        );
      });
    });
  }

  return client;
}
