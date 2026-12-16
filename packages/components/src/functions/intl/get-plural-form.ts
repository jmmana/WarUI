import type { WarButtonPluralForms } from '../../components/button/button-strings.js';

/** Returns the plural form. */
export function getPluralForm(
  value: string | WarButtonPluralForms,
  count: number,
  locale: string | undefined,
): string {
  if (typeof value === 'string') return value;
  const category = new Intl.PluralRules(locale || undefined).select(count);
  return value[category] ?? value.other;
}
