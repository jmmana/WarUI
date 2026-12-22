/** Reading the day period (AM or PM) a person typed. */
import type { FormatOptions } from './format-options.js';
import { dayPeriods } from './format-names.js';

const fold = (text: string, locale?: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(locale);


/** Which day period a word names: a label or alias, else the first unique prefix of one. */
export function matchMeridiem(
  raw: string,
  locale?: string,
  options: FormatOptions = {},
): 'am' | 'pm' | undefined {
  const d = dayPeriods(locale, options.meridiemLabels);
  const words: Record<'am' | 'pm', string[]> = {
    am: [d.am, ...(options.meridiemAliases?.am ?? [])].map((w) =>
      fold(w, locale),
    ),
    pm: [d.pm, ...(options.meridiemAliases?.pm ?? [])].map((w) =>
      fold(w, locale),
    ),
  };
  const typed = fold(raw.trim(), locale);
  if (typed === '') return undefined;
  for (const key of ['am', 'pm'] as const)
    if (words[key].includes(typed)) return key;
  const am = words.am.some((w) => w.startsWith(typed));
  const pm = words.pm.some((w) => w.startsWith(typed));
  if (am !== pm) return am ? 'am' : 'pm';
  return undefined;
}
