export function parseSummaryArguments(rawArgs = '', { now = new Date(), timeZone } = {}) {
  const trimmed = typeof rawArgs === 'string' ? rawArgs.trim() : '';
  if (!trimmed) {
    return {
      ok: true,
      period: null,
      filter: null,
    };
  }

  const tokens = trimmed.split(/\s+/);
  if (tokens.length > 2) {
    return { ok: false, error: 'INVALID_ARGUMENTS' };
  }

  let period = null;
  let filter = null;

  if (/^\d{1,2}\/\d{4}$/.test(tokens[0])) {
    period = tokens[0];
    if (tokens[1] !== undefined) {
      filter = tokens[1].toLowerCase();
    }
  } else {
    if (tokens.length > 1) {
      return { ok: false, error: 'INVALID_ARGUMENTS' };
    }
    filter = tokens[0].toLowerCase();
  }

  return {
    ok: true,
    period,
    filter,
  };
}

export function validateSummaryPeriod(rawPeriod) {
  if (typeof rawPeriod !== 'string') {
    return { ok: false, error: 'INVALID_PERIOD' };
  }

  const match = /^([1-9]|0[1-9]|1[0-2])\/([1-9]\d{3})$/.exec(rawPeriod);
  if (!match) {
    return { ok: false, error: 'INVALID_PERIOD' };
  }

  return {
    ok: true,
    period: {
      month: Number(match[1]),
      year: Number(match[2]),
    },
  };
}

export function validateSummaryFilter(rawFilter) {
  if (rawFilter === null || rawFilter === undefined) {
    return { ok: true, filter: null };
  }

  const normalized = String(rawFilter).trim().toLowerCase();
  if (!['ganho', 'despesa', 'saldo'].includes(normalized)) {
    return { ok: false, error: 'INVALID_FILTER' };
  }

  return { ok: true, filter: normalized };
}

export function resolveSummaryPeriod(rawPeriod, { now = new Date(), timeZone } = {}) {
  if (!rawPeriod) {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || undefined,
      year: 'numeric',
      month: '2-digit',
    });
    const parts = formatter.formatToParts(now);
    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    return year && month ? { year: Number(year), month: Number(month) } : null;
  }

  const match = /^([1-9]|0[1-9]|1[0-2])\/([1-9]\d{3})$/.exec(rawPeriod);
  if (!match) {
    return null;
  }

  return {
    month: Number(match[1]),
    year: Number(match[2]),
  };
}

export function getMonthName(month) {
  const names = [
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
  return names[month - 1] ?? null;
}
