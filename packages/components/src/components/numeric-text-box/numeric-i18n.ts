export { formatPseudoText as pseudoLocalize } from './numeric-pseudo.js';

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
