import { splitCommandArguments } from './parser.js';

export function parseExpenseArguments(rawArgs) {
  const { fixed, rest } = splitCommandArguments(rawArgs, 2);

  return {
    amount: fixed[0] ?? '',
    date: fixed[1] ?? '',
    description: rest,
  };
}

export function createExpenseCommand({ recordExpense }) {
  return {
    name: 'despesa',
    async execute(rawArgs) {
      const args = parseExpenseArguments(rawArgs);
      return recordExpense(args);
    },
  };
}
