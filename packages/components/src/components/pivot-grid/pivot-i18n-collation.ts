import { safeLocale } from './pivot-i18n-texts.js';
import { toAsciiDigits } from './pivot-i18n-numbers.js';

/* ----------------------------- collation ---------------------------- */

export interface WarPivotGridCollatorOptions {
  sensitivity?: Intl.CollatorOptions['sensitivity'];
  numeric?: boolean;
  caseFirst?: 'upper' | 'lower' | 'false';
}


export function memberCollator(
  locale: string | undefined,
  o: WarPivotGridCollatorOptions = {},
): Intl.Collator {
  return new Intl.Collator(safeLocale(locale ?? 'en'), {
    sensitivity: o.sensitivity ?? 'variant',
    numeric: o.numeric ?? false,
    caseFirst: o.caseFirst ?? 'false',
  });
}


export function sortMembersByLocale(
  labels: readonly string[],
  locale: string | undefined,
  o: WarPivotGridCollatorOptions = {},
  direction: 'asc' | 'desc' = 'asc',
): string[] {
  const c = memberCollator(locale, o);
  const sorted = [...labels].sort((a, b) => c.compare(a, b));
  return direction === 'desc' ? sorted.reverse() : sorted;
}


/* ------------------------------ search ------------------------------ */

export function matchMember(
  label: string,
  query: string,
  o: {
    locale?: string;
    sensitivity?: Intl.CollatorOptions['sensitivity'];
    mode?: 'contains' | 'startsWith';
  } = {},
): boolean {
  if (!query) return true;
  const c = memberCollator(o.locale, { sensitivity: o.sensitivity ?? 'base' });
  const q = toAsciiDigits(query);
  const l = toAsciiDigits(label);
  const n = [...q].length;
  const chars = [...l];
  if ((o.mode ?? 'contains') === 'startsWith')
    return c.compare(chars.slice(0, n).join(''), q) === 0;
  for (let i = 0; i + n <= chars.length; i++)
    if (c.compare(chars.slice(i, i + n).join(''), q) === 0) return true;
  return false;
}
