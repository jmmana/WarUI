import { SHORT_MONTH_NAMES } from './month-year-picker-model-fiscal.js';
import { formatLocaleMonth } from './month-year-picker-views.js';

/** Gets a month name without case or dots, to compare it. */
function getPlainName(name: string): string {
  return name.toLocaleLowerCase().replace(/\./g, '');
}

/** Replaces a leading month name of the picker's locale with the English one the parser reads. */
export function formatEnglishMonthText(text: string, locale: string): string {
  const [, word, rest] = /^([\p{L}.]+)(.*)$/u.exec(text) ?? [];
  if (!word) return text;
  const typed = getPlainName(word);
  for (let month = 1; month <= 12; month++) {
    for (const width of ['long', 'short'] as const) {
      if (getPlainName(formatLocaleMonth(2000, month, locale, width)) === typed) {
        return `${SHORT_MONTH_NAMES[month - 1]}${rest}`;
      }
    }
  }
  return text;
}
