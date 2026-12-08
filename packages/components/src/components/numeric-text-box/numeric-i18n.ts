const accents: Record<string, string> = {
  a: 'à',
  b: 'ƀ',
  c: 'ç',
  d: 'ð',
  e: 'é',
  f: 'ƒ',
  g: 'ĝ',
  h: 'ĥ',
  i: 'î',
  j: 'ĵ',
  k: 'ķ',
  l: 'ļ',
  m: 'ɱ',
  n: 'ñ',
  o: 'ö',
  p: 'þ',
  q: 'ǫ',
  r: 'ŕ',
  s: 'š',
  t: 'ţ',
  u: 'ü',
  v: 'ṽ',
  w: 'ŵ',
  x: 'ẋ',
  y: 'ý',
  z: 'ž',
};

/** Accents and lengthens a message so layout and untranslated text show up in testing. */
export function pseudoLocalize(text: string): string {
  const mapped = [...text]
    .map((char) => {
      const lower = accents[char.toLowerCase()];
      if (!lower) return char;
      return char === char.toLowerCase() ? lower : lower.toUpperCase();
    })
    .join('');
  return `[${mapped} ~~]`;
}

/** Expands `{value, plural, one {# item} other {# items}}` for a locale. */
export function formatPlural(
  template: string,
  value: number,
  locale?: string,
): string {
  return template.replace(
    /\{\s*\w+\s*,\s*plural\s*,((?:\s*(?:=\d+|\w+)\s*\{[^}]*\})+)\s*\}/g,
    (_all, body: string) => {
      const cases = new Map<string, string>();
      for (const match of body.matchAll(/(=\d+|\w+)\s*\{([^}]*)\}/g))
        cases.set(match[1] ?? '', match[2] ?? '');
      let category = 'other';
      try {
        category = new Intl.PluralRules(locale || undefined).select(value);
      } catch {
        // Unknown locale: the other form is used.
      }
      const text =
        cases.get(`=${value}`) ??
        cases.get(category) ??
        cases.get('other') ??
        '';
      return text.replace(/#/g, String(value));
    },
  );
}

/** Sorts numbers by their displayed text with locale rules (numeric collation). */
export function sortByDisplay(
  values: readonly number[],
  show: (value: number) => string,
  locale?: string,
): number[] {
  const collator = new Intl.Collator(locale || undefined, { numeric: true });
  return [...values].sort((a, b) => collator.compare(show(a), show(b)));
}

/** Canonical decimal text of typed digits, keeping every digit (no rounding to a double). */
export function exactDecimal(
  input: string,
  decimal: string,
  integerOnly: boolean,
): string | null {
  let text = input
    .trim()
    .replace(/−/g, '-')
    .replace(/[\s  _]/g, '');
  const groups = decimal === '.' ? ',' : '.';
  text = text.split(groups).join('');
  if (decimal !== '.') text = text.replace(decimal, '.');
  const pattern = integerOnly ? /^[+-]?\d+$/ : /^[+-]?(\d+\.?\d*|\.\d+)$/;
  if (!pattern.test(text)) return null;
  const sign = text.startsWith('-') ? '-' : '';
  text = text.replace(/^[+-]/, '');
  const [whole = '0', fraction = ''] = text.split('.');
  const digits = whole.replace(/^0+(?=\d)/, '') || '0';
  const tail = fraction.replace(/0+$/, '');
  const result = `${digits}${tail ? `.${tail}` : ''}`;
  return result === '0' ? '0' : `${sign}${result}`;
}
