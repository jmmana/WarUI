import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { getResolvedLocale } from './i18n.js';
import type { WarDataViewFormatting, WarDataViewRowColumn } from './types.js';

type Item = Record<string, unknown>;

interface FormatHost extends HTMLElement {
  locale?: string;
  formatting?: WarDataViewFormatting;
  [key: string]: unknown;
}

const caches = {
  number: new Map<string, Intl.NumberFormat>(),
  date: new Map<string, Intl.DateTimeFormat>(),
};

/** Formatter instances are cached per locale and options key. */
function numberFormat(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = caches.number.get(key);
  if (!format)
    caches.number.set(key, (format = new Intl.NumberFormat(locale, options)));
  return format;
}

export const formatterCacheSize = (): number =>
  caches.number.size + caches.date.size;

const localeFor = (host: FormatHost): string => {
  const base = host.locale || getResolvedLocale(host as never);
  const nu = host.formatting?.numberingSystem;
  if (!nu) return base;
  try {
    const locale = new Intl.Locale(base, { numberingSystem: nu });
    return locale.toString();
  } catch {
    return base;
  }
};

const message = (host: FormatHost, key: string): string =>
  dataViewFeatures.getMessage?.(host as never, key) ?? key;

/** Formats a number; null/undefined and NaN show localized placeholders. */
export function formatNumber(
  host: FormatHost,
  raw: unknown,
  column: WarDataViewRowColumn,
): string {
  if (raw === null || raw === undefined || raw === '')
    return message(host, 'format.empty');
  const value = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(value)) return message(host, 'format.invalidNumber');
  return numberFormat(localeFor(host), column.numberFormatOptions ?? {}).format(
    value,
  );
}

/** Currency with a per-row code; invalid or missing codes show the number plus a marker. */
export function formatCurrency(
  host: FormatHost,
  item: Item,
  column: WarDataViewRowColumn,
): string {
  const raw = item[column.field];
  if (raw === null || raw === undefined || raw === '')
    return message(host, 'format.empty');
  const value = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(value)) return message(host, 'format.invalidNumber');
  const code = String(
    (column.currencyField ? item[column.currencyField] : undefined) ??
      column.currency ??
      '',
  ).toUpperCase();
  const locale = localeFor(host);
  try {
    if (!/^[A-Z]{3}$/.test(code)) throw new RangeError('currency');
    return numberFormat(locale, {
      ...column.numberFormatOptions,
      style: 'currency',
      currency: code,
      currencyDisplay: column.currencyDisplay,
      currencySign: column.currencySign,
    }).format(value);
  } catch {
    const plain = numberFormat(locale, column.numberFormatOptions ?? {}).format(
      value,
    );
    return (
      dataViewFeatures.getMessage?.(host as never, 'format.invalidCurrency', {
        amount: plain,
      }) ?? plain
    );
  }
}

/** Display text for one cell; the raw item value is never modified. */
export function formatValue(
  host: FormatHost,
  item: Item,
  column: WarDataViewRowColumn,
): string {
  const raw = item[column.field];
  switch (column.format) {
    case 'number':
      return formatNumber(host, raw, column);
    case 'currency':
      return formatCurrency(host, item, column);
    default:
      return raw === null || raw === undefined ? '' : String(raw);
  }
}

registerDataViewFeatures({ formatValue: formatValue });
