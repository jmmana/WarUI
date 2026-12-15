export interface WarFormatOptions {
  locale?: string;
  numberingSystem?: string;
  timeZone?: string;
  calendar?: string;
  currency?: string;
  unit?: string;
  clock?: string;
}

const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();

function memo<T extends Intl.NumberFormat | Intl.DateTimeFormat>(
  kind: string,
  locale: string | undefined,
  options: object,
  make: () => T,
): T {
  const key = `${kind}|${locale}|${JSON.stringify(options)}`;
  let found = cache.get(key) as T | undefined;
  if (!found) {
    found = make();
    cache.set(key, found);
  }
  return found;
}

const extras = (o: WarFormatOptions) => ({
  ...(o.numberingSystem ? { numberingSystem: o.numberingSystem } : {}),
});

/** Number, currency or unit formatting from the shared locale options. */
export function formatNumber(
  value: number,
  o: WarFormatOptions = {},
  extra: Intl.NumberFormatOptions = {},
): string {
  const options: Intl.NumberFormatOptions = {
    ...extras(o),
    ...(o.currency ? { style: 'currency', currency: o.currency } : {}),
    ...(o.unit && !o.currency ? { style: 'unit', unit: o.unit } : {}),
    ...extra,
  };
  return memo(
    'n',
    o.locale,
    options,
    () => new Intl.NumberFormat(o.locale, options),
  ).format(value);
}

/** Date and time formatting from the shared locale, zone, calendar and clock options. */
export function formatDate(
  value: Date | number,
  o: WarFormatOptions = {},
  extra: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
): string {
  const options: Intl.DateTimeFormatOptions = {
    ...extras(o),
    ...(o.timeZone ? { timeZone: o.timeZone } : {}),
    ...(o.calendar ? { calendar: o.calendar } : {}),
    ...(o.clock ? { hour12: o.clock === '12' } : {}),
    ...extra,
  };
  return memo(
    'd',
    o.locale,
    options,
    () => new Intl.DateTimeFormat(o.locale, options),
  ).format(value);
}
