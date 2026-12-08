/** Locale-aware formatting of WarFileUploader. */

export function formatBytes(
  bytes: number,
  options: {
    locale?: string;
    units?: 'si' | 'binary';
    numberingSystem?: string;
  } = {},
): string {
  const base = options.units === 'binary' ? 1024 : 1000;
  const names =
    options.units === 'binary'
      ? ['B', 'KiB', 'MiB', 'GiB']
      : ['B', 'kB', 'MB', 'GB'];
  let value = bytes;
  let i = 0;
  while (value >= base && i < names.length - 1) {
    value /= base;
    i += 1;
  }
  const number = new Intl.NumberFormat(options.locale || undefined, {
    maximumFractionDigits: i === 0 ? 0 : 1,
    ...(options.numberingSystem
      ? { numberingSystem: options.numberingSystem }
      : {}),
  }).format(value);
  return `${number} ${names[i] ?? 'B'}`;
}

export function formatDate(
  ms: number,
  options: {
    locale?: string;
    timeZone?: string;
    style?: 'short' | 'medium' | 'long' | 'relative';
    now?: number;
  } = {},
): string {
  const locale = options.locale || undefined;
  if (options.style === 'relative') {
    const diff = (ms - (options.now ?? Date.now())) / 1000;
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const steps: [Intl.RelativeTimeFormatUnit, number][] = [
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
    ];
    for (const [unit, secs] of steps)
      if (Math.abs(diff) >= secs)
        return rtf.format(Math.round(diff / secs), unit);
    return rtf.format(Math.round(diff), 'second');
  }
  return new Intl.DateTimeFormat(locale, {
    dateStyle: options.style ?? 'medium',
    timeStyle: 'short',
    ...(options.timeZone ? { timeZone: options.timeZone } : {}),
  }).format(ms);
}

/** Shortens a name in the middle and keeps the extension: `long…name.pdf`. */
export function truncateMiddle(name: string, max: number): string {
  const chars = Array.from(name.normalize('NFC'));
  if (max <= 0 || chars.length <= max) return name;
  const keep = max - 1;
  const tail = Math.ceil(keep / 2);
  return `${chars.slice(0, keep - tail).join('')}…${chars.slice(chars.length - tail).join('')}`;
}

/** Marks and expands text to test layouts: `Hello` -> `[Ĥéļļö ~~~]`. */
export function pseudo(text: string): string {
  const map: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ö',
    u: 'ü',
    c: 'ç',
    n: 'ñ',
    l: 'ļ',
    h: 'ĥ',
  };
  const out = text.replace(/\{[^}]+\}|[a-z]/gi, (m) =>
    m.startsWith('{') ? m : (map[m.toLowerCase()] ?? m),
  );
  return `[${out} ${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

/** Picks the plural form of `forms` (`one`, `other`, ...) for `count`. */
export function plural(
  count: number,
  forms: Record<string, string>,
  locale?: string,
): string {
  const rule = new Intl.PluralRules(locale || undefined).select(count);
  return (forms[rule] ?? forms.other ?? '').replace(
    '{count}',
    new Intl.NumberFormat(locale || undefined).format(count),
  );
}

/** Names accepted types for people: `.pdf, image/*` -> `PDF, Images`. */
export function typeLabels(
  accept: string,
  names: Record<string, string> = {},
): string {
  return accept
    .split(',')
    .map((r) => r.trim())
    .filter(Boolean)
    .map(
      (r) =>
        names[r.toLowerCase()] ??
        (r.startsWith('.') ? r.slice(1).toUpperCase() : r),
    )
    .join(', ');
}
