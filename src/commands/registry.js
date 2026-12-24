export function createCommandRegistry(commands = []) {
  const handlers = new Map();

  for (const command of commands) {
    if (!command?.name || typeof command.execute !== 'function') {
      throw new TypeError('Comando inválido: informe name e execute.');
    }

    if (handlers.has(command.name)) {
      throw new Error(`Comando duplicado: ${command.name}`);
    }

    handlers.set(command.name, command);
  }

  return {
    get(name) {
      return handlers.get(name) ?? null;
    },
  };
}
