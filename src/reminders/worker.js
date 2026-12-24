import {
  claimDueReminder,
  markReminderFailed,
  markReminderSent,
} from './reminders.js';

export function createReminderWorker({
  pool,
  sendReminder,
  logger = console,
  intervalMs = 30_000,
  now = () => new Date(),
  setIntervalFn = setInterval,
  clearIntervalFn = clearInterval,
}) {
  let timer = null;
  let running = false;
  let stopped = false;

  async function runOnce() {
    if (running || stopped) {
      return;
    }

    running = true;
    try {
      while (!stopped) {
        const reminder = await claimDueReminder(pool, { now: now() });
        if (!reminder) {
          break;
        }

        try {
          await sendReminder(`Lembrete: ${reminder.message}`);
          await markReminderSent(pool, reminder.id);
        } catch (error) {
          await markReminderFailed(pool, {
            id: reminder.id,
            error,
            maxAttempts: 3,
            retryDelaySeconds: 60,
          });
          logger.error(`Falha ao enviar lembrete ${reminder.id}: ${error?.message ?? error}`);
        }
      }
    } catch (error) {
      logger.error(`Falha no worker de lembretes: ${error?.message ?? error}`);
    } finally {
      running = false;
    }
  }

  function start() {
    stopped = false;
    void runOnce();
    timer = setIntervalFn(() => {
      void runOnce();
    }, intervalMs);
  }

  async function stop() {
    stopped = true;
    if (timer) {
      clearIntervalFn(timer);
      timer = null;
    }
  }

  return { start, stop, runOnce };
}
