export const COMMAND_HELP = Object.freeze([
  Object.freeze({
    name: 'despesa',
    syntax: '!despesa <valor> <data> <descrição>',
    description: 'Registra uma despesa financeira.',
  }),
  Object.freeze({
    name: 'ganho',
    syntax: '!ganho <valor> <data> <descrição>',
    description: 'Registra um ganho financeiro.',
  }),
  Object.freeze({
    name: 'resumo',
    syntax: '!resumo [MM/AAAA] [ganho|despesa|saldo]',
    description: 'Mostra os totais financeiros de um mês, com filtro opcional.',
  }),
  Object.freeze({
    name: 'ajuda',
    syntax: '!ajuda [comando]',
    description: 'Lista os comandos ou mostra detalhes de um comando específico.',
  }),
  Object.freeze({
    name: 'lembrete',
    syntax: '!lembrete <DD/MM|DD/MM/AAAA> [HH:MM] <mensagem>',
    description: 'Cria um lembrete único; sem hora usa 09:00.',
  }),
  Object.freeze({
    name: 'lembretes',
    syntax: '!lembretes',
    description: 'Lista os lembretes pendentes.',
  }),
  Object.freeze({
    name: 'cancelarlembrete',
    syntax: '!cancelarlembrete <id>',
    description: 'Cancela um lembrete pendente pelo ID.',
  }),
]);

export function normalizeHelpCommandName(rawName) {
  if (typeof rawName !== 'string') {
    return '';
  }

  return rawName
    .trim()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

export function findCommandHelp(rawName) {
  const normalizedName = normalizeHelpCommandName(rawName);
  return COMMAND_HELP.find((command) => command.name === normalizedName) ?? null;
}

export function formatCommandHelpList() {
  return [
    'Comandos disponíveis:',
    ...COMMAND_HELP.map(
      (command) => `!${command.name} - ${command.description}`,
    ),
  ].join('\n');
}

export function formatCommandHelpDetails(command) {
  return `${command.syntax}\n${command.description}`;
}
