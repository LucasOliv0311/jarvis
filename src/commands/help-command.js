import {
  COMMAND_HELP,
  findCommandHelp,
} from './help.js';
import {
  formatHelpArgumentsErrorResponse,
  formatHelpCommandDetails,
  formatHelpCommandList,
  formatHelpCommandNotFoundResponse,
} from './responses.js';

export function createHelpCommand() {
  return {
    name: 'ajuda',
    async execute(rawArgs = '') {
      const trimmed = typeof rawArgs === 'string' ? rawArgs.trim() : '';

      if (!trimmed) {
        const lines = COMMAND_HELP.map(
          (command) => `!${command.name} - ${command.description}`,
        );
        return formatHelpCommandList(lines);
      }

      const tokens = trimmed.split(/\s+/);
      if (tokens.length !== 1) {
        return formatHelpArgumentsErrorResponse();
      }

      const command = findCommandHelp(tokens[0]);
      if (!command) {
        return formatHelpCommandNotFoundResponse(tokens[0]);
      }

      return formatHelpCommandDetails({
        syntax: command.syntax,
        description: command.description,
      });
    },
  };
}
