function normalizeCommandName(token) {
  return token.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function parseCommand(text) {
  if (typeof text !== 'string') {
    return null;
  }

  const trimmed = text.trim();
  if (!trimmed.startsWith('!')) {
    return null;
  }

  const body = trimmed.slice(1);
  const match = /^([^\s]*)(?:\s+([\s\S]*))?$/.exec(body);
  const name = normalizeCommandName(match[1]);
  const args = (match[2] ?? '').trim();

  return { name, args };
}

export function splitCommandArguments(rawArgs, fixedCount) {
  const trimmed = (rawArgs ?? '').trim();
  if (!trimmed) {
    return { fixed: [], rest: '' };
  }

  const fixed = [];
  let index = 0;

  while (fixed.length < fixedCount) {
    while (index < trimmed.length && /\s/.test(trimmed[index])) {
      index += 1;
    }

    if (index >= trimmed.length) {
      break;
    }

    const start = index;
    while (index < trimmed.length && !/\s/.test(trimmed[index])) {
      index += 1;
    }
    fixed.push(trimmed.slice(start, index));
  }

  while (index < trimmed.length && /\s/.test(trimmed[index])) {
    index += 1;
  }

  return { fixed, rest: trimmed.slice(index) };
}
