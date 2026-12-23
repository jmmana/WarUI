import type { WarDataViewRowColumn } from './types.js';
import { type TemplateResult, html } from 'lit';
import { registerDataViewFeatures } from './features.js';
import { type FormatHost, type Item, formatNumber, formatCurrency, formatDateText, textOf, parseDate, message, localeFor } from './i18nformat-dates.js';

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
