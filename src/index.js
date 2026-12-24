import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadConfig } from './config/index.js';
import { createPool } from './db/pool.js';
import { runMigrations } from './db/migrate.js';
import { createFinanceCommandRegistry } from './commands/finance-registry.js';
import { createCommandRouter } from './commands/router.js';
import { createMessageHandler } from './whatsapp/message-handler.js';
import {
  createWhatsAppClient,
  resolveAuthenticatedAccountIds,
} from './whatsapp/client.js';
import { createReminderWorker } from './reminders/worker.js';

export function createApp({
  config,
  logger = console,
  pool = createPool(config.db),
  createWhatsAppClientFn = createWhatsAppClient,
  resolveAuthenticatedAccountIdsFn = resolveAuthenticatedAccountIds,
  createReminderWorkerFn = createReminderWorker,
}) {
  let client = null;
  let authenticatedAccountIds = [];
  let reminderWorker = null;
  const registry = createFinanceCommandRegistry({
    pool,
    timeZone: config.botTimezone,
    logger,
  });
  const router = createCommandRouter({ registry });
  const handleMessage = createMessageHandler({
    router,
    ownerWhatsAppId: config.ownerWhatsAppId,
    getAuthenticatedAccountIds: () => authenticatedAccountIds,
  });

  client = createWhatsAppClientFn({
    sessionPath: config.whatsappSessionPath,
    headless: config.whatsappHeadless,
    onMessage: handleMessage,
    logger,
  });

  let stopped = false;

  async function stop() {
    if (stopped) {
      return;
    }
    stopped = true;

    try {
      await reminderWorker?.stop();
    } catch (error) {
      logger.error(`Falha ao encerrar worker de lembretes: ${error?.message ?? error}`);
    }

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
      authenticatedAccountIds = await resolveAuthenticatedAccountIdsFn(
        client,
        config.ownerWhatsAppId,
      );
      if (!authenticatedAccountIds.includes(config.ownerWhatsAppId)) {
        logger.error(
          'Conta autenticada do WhatsApp não corresponde a OWNER_WHATSAPP_ID; comandos serão ignorados.',
        );
      } else {
        reminderWorker = createReminderWorkerFn({
          pool,
          logger,
          sendReminder: async (message) => {
            await client.sendMessage(config.ownerWhatsAppId, message);
          },
        });
        reminderWorker.start();
      }
    } catch (error) {
      await stop();
      throw error;
    }
  }

  return {
    start,
    stop,
    client,
    pool,
    router,
    registry,
    handleMessage,
    getAuthenticatedAccountIds: () => authenticatedAccountIds,
  };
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
