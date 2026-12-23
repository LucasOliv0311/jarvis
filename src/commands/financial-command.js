import { parseFinancialArguments } from '../finance/validation.js';
import { splitCommandArguments } from './parser.js';
import {
  formatPersistenceErrorResponse,
  formatSuccessResponse,
  formatValidationErrorResponse,
} from './responses.js';

export function parseFinancialCommandArgs(rawArgs) {
  const { fixed, rest } = splitCommandArguments(rawArgs, 2);

  return {
    amount: fixed[0] ?? '',
    date: fixed[1] ?? '',
    description: rest,
  };
}

export function createFinancialCommand({
  name,
  type,
  timeZone,
  persistRecord,
  logger = console,
  now,
}) {
  return {
    name,
    async execute(rawArgs) {
      const args = parseFinancialCommandArgs(rawArgs);
      const validation = parseFinancialArguments(args, { timeZone, now });

      if (!validation.ok) {
        return formatValidationErrorResponse(validation.error);
      }

      try {
        const record = await persistRecord({ type, ...validation.record });
        return formatSuccessResponse(record);
      } catch (error) {
        logger.error(
          `Falha ao persistir registro financeiro (${type}): ${error?.message ?? error}`,
        );
        return formatPersistenceErrorResponse();
      }
    },
  };
}
