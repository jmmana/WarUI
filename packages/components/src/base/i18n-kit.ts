/** Shared text helpers of the component i18n modules: pseudo-locale, locale sorting and label shortening. */

export const PSEUDO_MAP: Readonly<Record<string, string>> = {
  a: 'ȧ',
  b: 'ƀ',
  c: 'ƈ',
  d: 'ḓ',
  e: 'ḗ',
  f: 'ƒ',
  g: 'ɠ',
  h: 'ħ',
  i: 'ī',
  j: 'ĵ',
  k: 'ķ',
  l: 'ŀ',
  m: 'ḿ',
  n: 'ƞ',
  o: 'ǿ',
  p: 'ƥ',
  q: 'ɋ',
  r: 'ř',
  s: 'ş',
  t: 'ŧ',
  u: 'ŭ',
  v: 'ṽ',
  w: 'ẇ',
  x: 'ẋ',
  y: 'ẏ',
  z: 'ẑ',
  A: 'Ȧ',
  B: 'Ɓ',
  C: 'Ƈ',
  D: 'Ḓ',
  E: 'Ḗ',
  F: 'Ƒ',
  G: 'Ɠ',
  H: 'Ħ',
  I: 'Ī',
  J: 'Ĵ',
  K: 'Ķ',
  L: 'Ŀ',
  M: 'Ḿ',
  N: 'Ƞ',
  O: 'Ǿ',
  P: 'Ƥ',
  Q: 'Ɋ',
  R: 'Ř',
  S: 'Ş',
  T: 'Ŧ',
  U: 'Ŭ',
  V: 'Ṽ',
  W: 'Ẇ',
  X: 'Ẋ',
  Y: 'Ẏ',
  Z: 'Ẑ',
};

/**
 * Transforms a string into a lengthened accented pseudo-locale representation
 * (`[... !!!]`) to test truncation, overflow and hardcoded text.
 */
export function pseudoLocaleText(text: string): string {
  if (!text) return text;
  const mapped = [...text].map((ch) => PSEUDO_MAP[ch] ?? ch).join('');
  const padCount = Math.max(1, Math.ceil(text.length * 0.3));
  return `[${mapped} ${'!'.repeat(padCount)}]`;
}

/** Sorts strings or labelled entries using `Intl.Collator` for the given locale. Never mutates the input. */
export function sortByLocaleLabel<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): T[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, {
      sensitivity: 'base',
      numeric: true,
      ...options,
    });
  } catch {
    collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  }
  return [...items].sort((a, b) => collator.compare(getLabel(a), getLabel(b)));
}

/**
 * Grapheme-safe label abbreviation that never splits surrogate pairs or
 * combining marks. Returns the original label when within `maxLength`.
 */
export function abbreviateGraphemes(
  label: string,
  maxLength: number,
  splitGraphemes: (text: string) => string[],
): string {
  const limit = Math.floor(maxLength);
  if (!label || !Number.isFinite(limit) || limit <= 0) return label;
  const graphemes = splitGraphemes(label);
  if (graphemes.length <= limit) return label;
  return `${graphemes.slice(0, Math.max(1, limit - 1)).join('')}…`;
}
