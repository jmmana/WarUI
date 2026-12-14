export interface WarGridTranslateOptions {
  readonly prefix?: string;
  readonly fn?: (key: string, locale: string) => string | undefined;
  readonly catalog?: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly sortBy?: 'key' | 'text';
  readonly filterBy?: 'key' | 'text';
  readonly exportAs?: 'key' | 'text';
}

export interface WarGridTranslator {
  /** Display text for a cell value used as a translation key; falls back to the key. */
  text(value: unknown, locale: string): string;
  sortValue(value: unknown, locale: string): string;
  filterValue(value: unknown, locale: string): string;
  exportValue(value: unknown, locale: string): string;
  compare(a: unknown, b: unknown, locale: string): number;
}

export function createTranslator(
  options: WarGridTranslateOptions,
): WarGridTranslator {
  const text = (value: unknown, locale: string): string => {
    if (value === null || value === undefined) return '';
    // eslint-disable-next-line @typescript-eslint/no-base-to-string
    const raw = String(value);
    const key = options.prefix ? `${options.prefix}${raw}` : raw;
    const hit =
      options.fn?.(key, locale) ??
      options.catalog?.[locale]?.[key] ??
      options.catalog?.[locale.split('-')[0] ?? '']?.[key];
    return hit ?? raw;
  };
  const pick =
    (mode: 'key' | 'text' | undefined, def: 'key' | 'text') =>
    (value: unknown, locale: string) =>
      (mode ?? def) === 'key'
        ? value === null || value === undefined
          ? ''
          // eslint-disable-next-line @typescript-eslint/no-base-to-string
          : String(value)
        : text(value, locale);
  const sortValue = pick(options.sortBy, 'text');
  return {
    text,
    sortValue,
    filterValue: pick(options.filterBy, 'text'),
    exportValue: pick(options.exportAs, 'text'),
    compare: (a, b, locale) =>
      sortValue(a, locale).localeCompare(sortValue(b, locale), locale),
  };
}
