/** Pattern transforms for the separator, the day period position and quoted text. */

/** Closes a quote that was left open; reports whether it had to. */
export function closeQuotes(pattern: string): {
  pattern: string;
  closed: boolean;
} {
  let inQuote = false;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] !== "'") continue;
    if (pattern[i + 1] === "'") {
      i++;
      continue;
    }
    inQuote = !inQuote;
  }
  return inQuote
    ? { pattern: `${pattern}'`, closed: true }
    : { pattern, closed: false };
}

/** Applies `fn` to the unquoted stretches of a pattern, leaving quoted text alone. */
function unquoted(pattern: string, fn: (part: string) => string): string {
  let out = '';
  let rest = pattern;
  while (rest.length > 0) {
    const open = rest.indexOf("'");
    if (open < 0) return out + fn(rest);
    out += fn(rest.slice(0, open));
    let end = open + 1;
    for (; end < rest.length; end++) {
      if (rest[end] !== "'") continue;
      if (rest[end + 1] === "'") end++;
      else break;
    }
    out += rest.slice(open, end + 1);
    rest = rest.slice(end + 1);
  }
  return out;
}

const quote = (text: string): string => `'${text.replace(/'/g, "''")}'`;

/** The literal text the locale puts between hour and minute. */
export function localeSeparator(locale: string | undefined): string {
  const parts = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(2024, 0, 1, 9, 5)));
  const hour = parts.findIndex((p) => p.type === 'hour');
  const minute = parts.findIndex((p) => p.type === 'minute');
  if (hour < 0 || minute < 0) return ':';
  const [from, to] = hour < minute ? [hour, minute] : [minute, hour];
  const text = parts
    .slice(from + 1, to)
    .map((p) => p.value)
    .join('')
    .replace(/[  ]/g, ' ');
  return text === '' ? ':' : text;
}

/** Replaces the unquoted `:` of a pattern with a separator (at most five characters). */
export function withSeparator(pattern: string, separator: string): string {
  const text = [...separator].slice(0, 5).join('');
  return unquoted(pattern, (part) => part.replace(/:/g, quote(text)));
}

/** Moves the day period token before or after the time. */
export function withMeridiemPosition(
  pattern: string,
  position: 'before' | 'after',
): string {
  let found = '';
  const rest = unquoted(pattern, (part) =>
    part.replace(/\s*[aA]\s*/, (m) => {
      found = m.includes('A') ? 'A' : 'a';
      return ' ';
    }),
  ).trim();
  if (found === '') return pattern;
  return position === 'before' ? `${found} ${rest}` : `${rest} ${found}`;
}
