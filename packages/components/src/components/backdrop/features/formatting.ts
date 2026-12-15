/**
 * Backdrop i18n formatting: ICU plurals, pseudo-locale, numbers, dates/ETA,
 * quantities and middle-truncation.
 * Roadmap IDs: BKDP-A09-F01, BKDP-A09-F02, BKDP-A09-F03, BKDP-A09-F04,
 * BKDP-A09-F05, BKDP-A09-F06, BKDP-A09-F07, BKDP-A09-F08.
 */
import {
  formatBackdropDate,
  formatBackdropNumber,
  formatBackdropQuantity,
  formatIcuPlural,
  toBackdropPseudoLocale,
  truncateBackdropMiddle,
} from '../backdrop-i18n.js';
import type { WarBackdrop } from '../war-backdrop.js';

export function formatMessage(
  host: WarBackdrop,
  locale: string,
  key: string,
  values: Record<string, string | number> | undefined,
  fallback: (key: string, values?: Record<string, string | number>) => string,
): string {
  const own = host.messages?.[key];
  let text =
    own !== undefined
      ? formatIcuPlural(own, values ?? {}, locale, (n) =>
          formatNumber(host, locale, n),
        )
      : fallback(key, values);
  if (host.pseudo)
    text = text === key ? `[!${key}!]` : toBackdropPseudoLocale(text);
  return text;
}

export function formatNumber(
  host: WarBackdrop,
  locale: string,
  value: number,
  percent = false,
): string {
  return formatBackdropNumber(value, {
    locale,
    numberingSystem: host.numberingSystem,
    compact: host.numberFormat === 'compact',
    percent,
  });
}

export function formatEta(
  host: WarBackdrop,
  locale: string,
  t: (key: string, values?: Record<string, string | number>) => string,
): string {
  const when = formatBackdropDate(host.eta, {
    locale,
    calendar: host.calendar,
    timeZone: host.timeZone,
    relative: host.etaMode === 'relative',
  });
  return when ? t('backdropEta', { when }) : '';
}

export function formatQuantity(host: WarBackdrop, locale: string): string {
  if (host.amount === undefined || !Number.isFinite(host.amount)) return '';
  return formatBackdropQuantity(host.amount, {
    locale,
    currency: host.currency,
    unit: host.unit,
    unitSystem: host.unitSystem,
    numberingSystem: host.numberingSystem,
  });
}

export function shorten(
  host: WarBackdrop,
  locale: string,
  label: string,
): string {
  return host.maxLabel
    ? truncateBackdropMiddle(label, host.maxLabel, locale)
    : label;
}
