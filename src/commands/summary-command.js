import { getMonthlyFinancialSummary } from '../db/financial-records.js';
import {
  formatInvalidFilterResponse,
  formatInvalidPeriodResponse,
  formatInvalidSummaryArgumentsResponse,
  formatSummaryQueryErrorResponse,
  formatSummaryResponse,
} from './responses.js';
import {
  parseSummaryArguments,
  resolveSummaryPeriod,
  validateSummaryFilter,
  validateSummaryPeriod,
} from './summary-parser.js';

export function createSummaryCommand({
  pool,
  timeZone,
  logger = console,
  now = () => new Date(),
}) {
  return {
    name: 'resumo',
    async execute(rawArgs = '') {
      const parsed = parseSummaryArguments(rawArgs);
      if (!parsed.ok) {
        return formatInvalidSummaryArgumentsResponse();
      }

      let period;
      if (parsed.period) {
        const periodValidation = validateSummaryPeriod(parsed.period);
        if (!periodValidation.ok) {
          return formatInvalidPeriodResponse();
        }
        period = periodValidation.period;
      } else {
        period = resolveSummaryPeriod(null, {
          now: now(),
          timeZone,
        });
        if (!period) {
          return formatInvalidPeriodResponse();
        }
      }

      const filterValidation = validateSummaryFilter(parsed.filter);
      if (!filterValidation.ok) {
        return formatInvalidFilterResponse();
      }

      try {
        const summary = await getMonthlyFinancialSummary(pool, period);
        return formatSummaryResponse({
          year: period.year,
          month: period.month,
          income: summary.income,
          expense: summary.expense,
          balance: summary.balance,
          filter: filterValidation.filter,
        });
      } catch (error) {
        logger.error(`Falha ao consultar resumo financeiro: ${error?.message ?? error}`);
        return formatSummaryQueryErrorResponse();
      }
    },
  };
}
