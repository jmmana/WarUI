import { html, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { getResolvedLocale } from './i18n.js';
import type { WarDataViewFormatting, WarDataViewRowColumn } from './types.js';

type Item = Record<string, unknown>;

interface FormatHost extends HTMLElement {
  locale?: string;
  formatting?: WarDataViewFormatting;
  [key: string]: unknown;
}

const CACHE_LIMIT = 64;
const dateCache = new Map<string, Intl.DateTimeFormat>();
const caches = {
  number: new Map<string, Intl.NumberFormat>(),
  date: dateCache,
};

/** Formatter instances are cached per locale and options key. */
/** Drops the oldest entry once a cache reaches its limit, so locale switches cannot leak. */
function bound(cache: Map<string, unknown>): void {
  if (cache.size >= CACHE_LIMIT)
    cache.delete(cache.keys().next().value as string);
}

function numberFormat(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = caches.number.get(key);
  if (!format) {
    bound(caches.number);
    caches.number.set(key, (format = new Intl.NumberFormat(locale, options)));
  }
  return format;
}

export const formatterCacheSize = (): number =>
  caches.number.size + caches.date.size;

const textOf = (raw: unknown): string =>
  typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean'
    ? String(raw)
    : '';

const localeFor = (host: FormatHost): string => {
  const base = host.locale || getResolvedLocale(host);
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
  dataViewFeatures.getMessage?.(host, key) ?? key;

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
  const perRow = column.currencyField ? item[column.currencyField] : undefined;
  const code = (
    typeof perRow === 'string' ? perRow : (column.currency ?? '')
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
      dataViewFeatures.getMessage?.(host, 'format.invalidCurrency', {
        amount: plain,
      }) ?? plain
    );
  }
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Parses a date value; date-only strings are calendar dates (UTC midnight). */
export function parseDate(
  raw: unknown,
  column: WarDataViewRowColumn,
): { date: Date; calendar: boolean } | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined;
  const calendar =
    column.valueType === 'date' ||
    (column.valueType === undefined &&
      typeof raw === 'string' &&
      DATE_ONLY.test(raw));
  const date =
    raw instanceof Date
      ? raw
      : new Date(typeof raw === 'number' ? raw : textOf(raw));
  return Number.isNaN(date.getTime()) ? undefined : { date, calendar };
}

/** Time zone and hourCycle precedence: field, then instance, then system. */
export function dateOptions(
  host: FormatHost,
  column: WarDataViewRowColumn,
  calendar: boolean,
): Intl.DateTimeFormatOptions {
  const field = column.dateTimeFormatOptions ?? {};
  const options: Intl.DateTimeFormatOptions = { ...field };
  if (
    !options.dateStyle &&
    !options.timeStyle &&
    !options.year &&
    !options.month &&
    !options.day &&
    !options.hour
  )
    Object.assign(
      options,
      calendar
        ? { dateStyle: 'medium' }
        : { dateStyle: 'medium', timeStyle: 'short' },
    );
  options.timeZone = calendar
    ? 'UTC'
    : (field.timeZone ?? host.formatting?.timeZone);
  if (!options.hourCycle && !options.hour12 && host.formatting?.hourCycle)
    options.hourCycle = host.formatting.hourCycle;
  return options;
}

export function formatDateText(
  host: FormatHost,
  raw: unknown,
  column: WarDataViewRowColumn,
): { text: string; iso?: string } {
  const parsed = parseDate(raw, column);
  if (!parsed) {
    return {
      text:
        raw === null || raw === undefined || raw === ''
          ? message(host, 'format.empty')
          : message(host, 'format.invalidDate'),
    };
  }
  const locale = localeFor(host);
  const options = dateOptions(host, column, parsed.calendar);
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = dateCache.get(key);
  if (!format) bound(dateCache);
  dateCache.set(key, (format = new Intl.DateTimeFormat(locale, options)));
  return {
    text: format.format(parsed.date),
    iso: parsed.calendar
      ? parsed.date.toISOString().slice(0, 10)
      : parsed.date.toISOString(),
  };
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
    case 'date':
      return formatDateText(host, raw, column).text;
    default:
      return textOf(raw);
  }
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** Picks the largest unit whose threshold (seconds, configurable) is reached. */
export function relativeText(
  host: FormatHost,
  raw: unknown,
  column: WarDataViewRowColumn,
  now = Date.now(),
): { text: string; absolute?: string; iso?: string } {
  const parsed = parseDate(raw, column);
  if (!parsed)
    return {
      text: message(
        host,
        raw === null || raw === undefined || raw === ''
          ? 'format.empty'
          : 'format.invalidDate',
      ),
    };
  const seconds = Math.round((parsed.date.getTime() - now) / 1000);
  const thresholds = column.relativeOptions?.thresholds ?? {};
  const unit =
    UNITS.find(
      ([name, size]) => Math.abs(seconds) >= (thresholds[name] ?? size),
    )?.[0] ?? 'second';
  const size = UNITS.find(([name]) => name === unit)![1];
  const value = Math.trunc(seconds / size);
  const format = new Intl.RelativeTimeFormat(localeFor(host), {
    numeric: column.relativeOptions?.numeric ?? 'auto',
    style: column.relativeOptions?.style ?? 'long',
  });
  return {
    text: format.format(value, unit),
    absolute: formatDateText(host, raw, { ...column, format: 'date' }).text,
    iso: parsed.date.toISOString(),
  };
}

/** Localized duration from seconds, via Intl.DurationFormat when available. */
export function durationText(host: FormatHost, raw: unknown): string {
  const total = Number(raw);
  if (
    raw === null ||
    raw === undefined ||
    raw === '' ||
    !Number.isFinite(total)
  )
    return message(
      host,
      raw === null || raw === undefined || raw === ''
        ? 'format.empty'
        : 'format.invalidNumber',
    );
  const abs = Math.abs(Math.round(total));
  const parts = {
    hours: Math.floor(abs / 3600),
    minutes: Math.floor((abs % 3600) / 60),
    seconds: abs % 60,
  };
  const Duration = (
    Intl as unknown as {
      DurationFormat?: new (
        l: string,
        o: object,
      ) => { format(p: object): string };
    }
  ).DurationFormat;
  if (Duration)
    return new Duration(localeFor(host), { style: 'narrow' }).format(parts);
  const unit = (n: number, u: string): string =>
    new Intl.NumberFormat(localeFor(host), {
      style: 'unit',
      unit: u,
      unitDisplay: 'narrow',
    }).format(n);
  return [
    parts.hours && unit(parts.hours, 'hour'),
    parts.minutes && unit(parts.minutes, 'minute'),
    (parts.seconds || !abs) && unit(parts.seconds, 'second'),
  ]
    .filter(Boolean)
    .join(' ');
}

const timers = new WeakMap<object, ReturnType<typeof setInterval>>();

/** Refreshes only the label text of relative cells; pauses while hidden. */
export function syncRelative(
  host: FormatHost & { shadowRoot: ShadowRoot | null },
): void {
  const every = host.formatting?.relativeRefreshInterval ?? 0;
  const existing = timers.get(host);
  if (existing !== undefined) clearInterval(existing);
  timers.delete(host);
  if (every <= 0) return;
  timers.set(
    host,
    setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      for (const el of host.shadowRoot?.querySelectorAll<HTMLElement>(
        'time[data-war-relative]',
      ) ?? []) {
        const iso = el.getAttribute('datetime');
        if (!iso) continue;
        const column = {
          field: '',
          format: 'relative',
        } as WarDataViewRowColumn;
        const next = relativeText(host, iso, column).text;
        if (el.textContent !== next) el.textContent = next;
      }
    }, every),
  );
}

/** Markup for a cell: dates render as <time datetime>. */
export function formatCell(
  host: FormatHost,
  item: Item,
  column: WarDataViewRowColumn,
): string | TemplateResult {
  if (column.format === 'date') {
    const { text, iso } = formatDateText(host, item[column.field], column);
    return iso ? html`<time datetime=${iso}>${text}</time>` : text;
  }
  if (column.format === 'relative') {
    const { text, absolute, iso } = relativeText(
      host,
      item[column.field],
      column,
    );
    return iso
      ? html`<time datetime=${iso} title=${absolute ?? ''} data-war-relative
          >${text}</time
        >`
      : text;
  }
  if (column.format === 'duration')
    return durationText(host, item[column.field]);
  return formatValue(host, item, column);
}

registerDataViewFeatures({
  formatValue: formatCell,
  syncRelative: syncRelative,
});
