import { sortByLocaleLabel } from '../../base/i18n-kit.js';


/** Sorts arbitrary items by a label accessor using `Intl.Collator` without mutating the input. */
export function sortTextAreaItemsByLocale<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): T[] {
  return sortByLocaleLabel(items, getLabel, locale, options);
}