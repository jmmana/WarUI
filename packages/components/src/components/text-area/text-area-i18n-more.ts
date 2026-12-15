


/** Sorts arbitrary items by a label accessor using `Intl.Collator` without mutating the input. */
export function sortTextAreaItemsByLocale<T>(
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