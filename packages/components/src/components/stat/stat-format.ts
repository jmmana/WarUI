/** Locale and number text of `war-stat`. */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { toNumber } from '../chart-kit/chart-fields.js';

/** What a formatter is writing: the big value or the size of the change. */
export type WarStatFormatKind = 'value' | 'delta';

export type WarStatFormatter = (
  value: number,
  kind: WarStatFormatKind,
) => string;

/** The properties the text helpers read. */
export interface StatFormatHost extends HTMLElement {
  formatter: WarStatFormatter | null;
}

/** The global locale, or the nearest `lang`, or English. */
export function getStatLocale(host: HTMLElement): string {
  return resolveLocale(
    WarUIConfig.get().locale,
    closestAttribute(host, 'lang'),
  );
}

/** Formats a number for the card; a delta is a ratio written as a percentage. */
export function formatStatNumber(
  host: StatFormatHost,
  value: number,
  kind: WarStatFormatKind,
): string {
  if (host.formatter) return host.formatter(value, kind);
  return new Intl.NumberFormat(
    getStatLocale(host),
    kind === 'delta'
      ? { style: 'percent', maximumFractionDigits: 1 }
      : { maximumFractionDigits: 2 },
  ).format(value);
}

/** The text of the big value: a formatted number, the text itself or a dash. */
export function formatStatValue(
  host: StatFormatHost,
  value: unknown,
): string {
  const number = toNumber(value);
  if (number !== null) return formatStatNumber(host, number, 'value');
  return typeof value === 'string' && value !== '' ? value : '—';
}
