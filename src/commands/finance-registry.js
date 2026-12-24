import { createFinancialRecord } from '../db/financial-records.js';
import { createFinancialCommand } from './financial-command.js';
import { createSummaryCommand } from './summary-command.js';
import { createHelpCommand } from './help-command.js';
import { createCommandRegistry } from './registry.js';

export function createFinanceCommandRegistry({
  pool,
  timeZone,
  logger = console,
}) {
  const persistRecord = (record) => createFinancialRecord(pool, record);

  return createCommandRegistry([
    createFinancialCommand({
      name: 'despesa',
      type: 'expense',
      timeZone,
      persistRecord,
      logger,
    }),
    createFinancialCommand({
      name: 'ganho',
      type: 'income',
      timeZone,
      persistRecord,
      logger,
    }),
    createSummaryCommand({
      pool,
      timeZone,
      logger,
    }),
    createHelpCommand(),
  ]);
}
