export function normalizeAmount(rawValue) {
  if (typeof rawValue !== 'string') {
    return null;
  }

  const token = rawValue.trim();
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(token)) {
    return null;
  }

  const [rawInteger, rawFraction = ''] = token.replace(',', '.').split('.');
  const integer = rawInteger.replace(/^0+(?=\d)/, '');

  if (integer.length > 12) {
    return null;
  }

  if (integer === '0' && !/[1-9]/.test(rawFraction)) {
    return null;
  }

  return `${integer}.${rawFraction.padEnd(2, '0')}`;
}

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month - 1];
}

function getYearInTimeZone(now, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timeZone || undefined,
    year: 'numeric',
  });
  const yearPart = formatter.formatToParts(now).find((part) => part.type === 'year');
  return Number(yearPart.value);
}

export function normalizeDate(
  rawValue,
  { timeZone, now = new Date() } = {},
) {
  if (typeof rawValue !== 'string') {
    return null;
  }

  const token = rawValue.trim();
  const match = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(token);
  if (!match) {
    return null;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = match[3] ? Number(match[3]) : getYearInTimeZone(now, timeZone);

  if (year < 1 || month < 1 || month > 12) {
    return null;
  }

  if (day < 1 || day > daysInMonth(year, month)) {
    return null;
  }

  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseFinancialArguments(
  { amount, date, description },
  options = {},
) {
  const normalizedAmount = normalizeAmount(amount);
  if (!normalizedAmount) {
    return { ok: false, error: 'INVALID_AMOUNT' };
  }

  const normalizedDate = normalizeDate(date, options);
  if (!normalizedDate) {
    return { ok: false, error: 'INVALID_DATE' };
  }

  const normalizedDescription = (description ?? '').trim();
  if (!normalizedDescription) {
    return { ok: false, error: 'MISSING_DESCRIPTION' };
  }

  return {
    ok: true,
    record: {
      amount: normalizedAmount,
      occurredOn: normalizedDate,
      description: normalizedDescription,
    },
  };
}
