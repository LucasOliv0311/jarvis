import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadConfig } from './config/index.js';
import { createPool } from './db/pool.js';
import { runMigrations } from './db/migrate.js';
import { createFinanceCommandRegistry } from './commands/finance-registry.js';
import { createCommandRouter } from './commands/router.js';
import { createMessageHandler } from './whatsapp/message-handler.js';
import { createWhatsAppClient } from './whatsapp/client.js';

export function createApp({
  config,
  logger = console,
  pool = createPool(config.db),
  createWhatsAppClientFn = createWhatsAppClient,
}) {
  let client = null;
  const registry = createFinanceCommandRegistry({
    pool,
    timeZone: config.botTimezone,
    logger,
  });
  const router = createCommandRouter({ registry });
  const handleMessage = createMessageHandler({
    router,
    ownerWhatsAppId: config.ownerWhatsAppId,
    getAuthenticatedAccountId: () => client?.info?.wid?._serialized ?? null,
  });

  client = createWhatsAppClientFn({
    sessionPath: config.whatsappSessionPath,
    onMessage: handleMessage,
    logger,
  });

  if (typeof client.on === 'function') {
    client.on('ready', () => {
      const authenticatedAccountId = client.info?.wid?._serialized ?? null;
      if (authenticatedAccountId !== config.ownerWhatsAppId) {
        logger.error(
          'Conta autenticada do WhatsApp não corresponde a OWNER_WHATSAPP_ID; comandos serão ignorados.',
        );
      }
    });
  }

  let stopped = false;

  async function stop() {
    if (stopped) {
      return;
    }
    stopped = true;

    try {
      await client?.destroy();
    } catch (error) {
      logger.error(`Falha ao encerrar cliente WhatsApp: ${error?.message ?? error}`);
    }

    try {
      await pool.end();
    } catch (error) {
      logger.error(`Falha ao encerrar pool PostgreSQL: ${error?.message ?? error}`);
    }
  }

  async function start() {
    try {
      await runMigrations(pool, { logger });
      await client.initialize();
    } catch (error) {
      await stop();
      throw error;
    }
  }

  return { start, stop, client, pool, router, registry, handleMessage };
}

async function main() {
  let config;
  try {
    config = loadConfig(process.env);
  } catch (error) {
    console.error(`Configuração inválida: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const app = createApp({ config, logger: console });
  let shuttingDown = false;

  const shutdown = async (signal) => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`Encerrando bot (${signal})...`);
    await app.stop();
  };

  process.once('SIGINT', () => {
    void shutdown('SIGINT').finally(() => process.exit(0));
  });
  process.once('SIGTERM', () => {
    void shutdown('SIGTERM').finally(() => process.exit(0));
  });

  try {
    await app.start();
  } catch (error) {
    console.error(`Falha ao iniciar o bot: ${error?.message ?? error}`);
    process.exitCode = 1;
  }
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  await main();
}
