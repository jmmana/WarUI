export type NumberingSystem =
  | 'latn'
  | 'arab'
  | 'arabext'
  | 'deva'
  | 'beng'
  | 'thai'
  | 'hanidec'
  | 'fullwide';

const cache = new Map<string, Intl.NumberFormat>();

/** Formats a number with a chosen Unicode numbering system. */
export function formatWithNumbering(
  value: number,
  locale: string,
  system: NumberingSystem,
  options: Intl.NumberFormatOptions = {},
): string {
  const key = JSON.stringify([locale, system, options]);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(`${locale}-u-nu-${system}`, options);
    cache.set(key, f);
  }
  return f.format(value);
}

const DIGITS: Record<string, string> = {};
for (const system of [
  'arab',
  'arabext',
  'deva',
  'beng',
  'thai',
  'hanidec',
  'fullwide',
] as const) {
  const f = new Intl.NumberFormat('en-u-nu-' + system, { useGrouping: false });
  for (let d = 0; d <= 9; d++) DIGITS[f.format(d)] = String(d);
}

/** Converts native digits in typed text to ASCII digits so they can be parsed. */
export function normalizeNativeDigits(text: string): string {
  return Array.from(text, (ch) => DIGITS[ch] ?? ch).join('');
}
