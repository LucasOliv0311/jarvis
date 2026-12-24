function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month - 1];
}

function getYearInTimeZone(now, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
  });
  const part = formatter.formatToParts(now).find((item) => item.type === 'year');
  return Number(part?.value);
}

export function parseReminderArguments(rawArgs = '', options = {}) {
  const trimmed = typeof rawArgs === 'string' ? rawArgs.trim() : '';
  if (!trimmed) {
    return { ok: false, error: 'INVALID_ARGUMENTS' };
  }

  const tokens = trimmed.split(/\s+/);
  const dateToken = tokens.shift() ?? '';

  const dateMatch = /^([0]?[1-9]|[12]\d|3[01])\/([0]?[1-9]|1[0-2])(\/\d{4})?$/.exec(dateToken);
  if (!dateMatch) {
    return { ok: false, error: 'INVALID_DATE' };
  }

  const day = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const now = options.now ?? new Date();
  const timeZone = options.timeZone ?? 'UTC';
  const year = dateMatch[3]
    ? Number(dateMatch[3].slice(1))
    : getYearInTimeZone(now, timeZone);

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return { ok: false, error: 'INVALID_DATE' };
  }

  let hour = 9;
  let minute = 0;
  let messageTokens = tokens;

  if (/^\d{1,2}:\d{2}$/.test(tokens[0] ?? '')) {
    const [rawHour, rawMinute] = tokens.shift().split(':').map(Number);
    if (rawHour > 23 || rawMinute > 59) {
      return { ok: false, error: 'INVALID_TIME' };
    }
    hour = rawHour;
    minute = rawMinute;
  }

  messageTokens = tokens;
  const message = messageTokens.join(' ').trim();
  if (!message) {
    return { ok: false, error: 'MISSING_MESSAGE' };
  }

  return {
    ok: true,
    reminder: {
      day,
      month,
      year,
      hour,
      minute,
      message,
    },
  };
}

export function validateReminderSchedule(parsedReminder, { now = new Date(), timeZone = 'UTC' } = {}) {
  if (!parsedReminder?.year || !parsedReminder?.month || !parsedReminder?.day) {
    return { ok: false, error: 'INVALID_DATE' };
  }

  const scheduledAt = zonedLocalTimeToUtc(parsedReminder, timeZone);
  if (Number.isNaN(scheduledAt.getTime())) {
    return { ok: false, error: 'INVALID_DATE' };
  }

  if (scheduledAt.getTime() <= now.getTime()) {
    return { ok: false, error: 'PAST_SCHEDULE' };
  }

  return { ok: true, scheduledAt };
}

export function zonedLocalTimeToUtc({ year, month, day, hour, minute }, timeZone) {
  const targetWallTime = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  let candidate = targetWallTime;

  for (let index = 0; index < 8; index += 1) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date(candidate));

    const values = Object.fromEntries(
      parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]),
    );

    const representedWallTime = Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day),
      Number(values.hour),
      Number(values.minute),
      Number(values.second ?? 0),
      0,
    );

    const difference = targetWallTime - representedWallTime;
    if (difference === 0) {
      return new Date(candidate);
    }
    candidate += difference;
  }

  return new Date(candidate);
}
