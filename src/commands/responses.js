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
