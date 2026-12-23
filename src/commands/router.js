import { formatUnknownCommandResponse } from './responses.js';
import { parseCommand } from './parser.js';

export function createCommandRouter({ registry }) {
  return {
    async route(text) {
      const command = parseCommand(text);
      if (!command) {
        return null;
      }

      const handler = registry.get(command.name);
      if (!handler) {
        return formatUnknownCommandResponse();
      }

      return handler.execute(command.args);
    },
  };
}
