const TYPE_LABELS = {
  expense: 'Despesa registrada',
  income: 'Ganho registrado',
};

const VALIDATION_MESSAGES = {
  INVALID_AMOUNT: 'Erro: valor inválido. Informe um número positivo com até duas casas decimais.',
  INVALID_DATE: 'Erro: data inválida. Use DD/MM ou DD/MM/AAAA.',
  MISSING_DESCRIPTION: 'Erro: informe uma descrição para o registro.',
};

export function formatSuccessResponse(record) {
  const label = TYPE_LABELS[record.type] ?? 'Registro salvo';
  const [integerPart, fractionPart = '00'] = String(record.amount).split('.');
  const amount = `${integerPart},${`${fractionPart}00`.slice(0, 2)}`;
  const [year, month, day] = String(record.occurred_on).split('-');
  const date = [day, month, year].filter(Boolean).join('/');

  return `${label}: R$ ${amount} em ${date} - ${record.description}.`;
}

export function formatValidationErrorResponse(errorCode) {
  return VALIDATION_MESSAGES[errorCode] ?? 'Erro: argumentos inválidos.';
}

export function formatPersistenceErrorResponse() {
  return 'Erro: não foi possível salvar o registro. Tente novamente.';
}

export function formatUnknownCommandResponse() {
  return 'Comando não reconhecido.';
}

const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

function formatCurrency(value) {
  const [integerPart, fractionPart = '00'] = String(value ?? '0').split('.');
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, '') || '0';
  const groupedInteger = normalizedInteger.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const normalizedFraction = `${fractionPart}00`.slice(0, 2);
  return `R$ ${groupedInteger},${normalizedFraction}`;
}

export function formatSummaryResponse({ year, month, income, expense, balance, filter = null }) {
  const header = `Resumo de ${MONTH_NAMES[month - 1]}/${year}:`;

  if (filter === 'ganho') {
    return `${header}\nGanhos: ${formatCurrency(income)}`;
  }
  if (filter === 'despesa') {
    return `${header}\nDespesas: ${formatCurrency(expense)}`;
  }
  if (filter === 'saldo') {
    return `${header}\nSaldo: ${formatCurrency(balance)}`;
  }

  return `${header}\nGanhos: ${formatCurrency(income)}\nDespesas: ${formatCurrency(expense)}\nSaldo: ${formatCurrency(balance)}`;
}

export function formatInvalidPeriodResponse() {
  return 'Erro: período inválido. Use MM/AAAA.';
}

export function formatInvalidFilterResponse() {
  return 'Erro: filtro inválido. Use ganho, despesa ou saldo.';
}

export function formatInvalidSummaryArgumentsResponse() {
  return 'Erro: argumentos inválidos. Use !resumo [MM/AAAA] [ganho|despesa|saldo].';
}

export function formatSummaryQueryErrorResponse() {
  return 'Erro: não foi possível consultar o resumo. Tente novamente.';
}

export function formatHelpCommandList(commandLines) {
  return `Comandos disponíveis:\n${commandLines.join('\n')}`;
}

export function formatHelpCommandDetails(command) {
  return `${command.syntax}\n${command.description}`;
}

export function formatHelpCommandNotFoundResponse(commandName) {
  return `Erro: comando '${commandName}' não encontrado. Use !ajuda para listar os comandos.`;
}

export function formatHelpArgumentsErrorResponse() {
  return 'Erro: argumentos inválidos. Use !ajuda [comando].';
}

export function formatReminderCreatedResponse({ id, date, time, message }) {
  return `Lembrete criado #${id} para ${date} às ${time} - ${message}.`;
}

export function formatReminderInvalidDateResponse() {
  return 'Erro: data inválida. Use DD/MM ou DD/MM/AAAA.';
}

export function formatReminderInvalidTimeResponse() {
  return 'Erro: hora inválida. Use HH:MM.';
}

export function formatReminderMissingMessageResponse() {
  return 'Erro: informe a mensagem do lembrete.';
}

export function formatReminderPastScheduleResponse() {
  return 'Erro: o lembrete precisa ser agendado para uma data/hora futura.';
}

export function formatReminderInvalidArgumentsResponse() {
  return 'Erro: argumentos inválidos. Use !lembrete <DD/MM|DD/MM/AAAA> [HH:MM] <mensagem>.';
}
