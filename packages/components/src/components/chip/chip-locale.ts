import { formatMessage, type MessageValues } from '@warlockcode/warui-core/i18n/catalog';
import {
  detectDirection,
  resolveDirection,
} from '@warlockcode/warui-core/i18n/locale';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import {
  formatChipDate,
  formatChipQuantity,
  toPseudoLocale,
} from './chip-i18n.js';
import type { WarChipLocaleChange } from './chip-types.js';
import { chipMessages } from './chip-messages.js';
import type { WarChipHost } from './chip-host.js';

/** Parse chip bcp47. */
export function parseChipBcp47(
  host: WarChipHost,
  value: unknown,
): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(value.trim())[0];
  } catch {
    return undefined;
  }
}

/** Get chip own locale. */
export function getChipOwnLocale(host: WarChipHost): string | undefined {
  return (
    parseChipBcp47(host, host.fixedLocale) ?? parseChipBcp47(host, host.locale)
  );
}

/**
 * The writing direction in use: the `dir` attribute (`auto` follows the
 * label), else the direction of `locale` when set, else the inherited one.
 */
export function getChipDirection(host: WarChipHost): 'ltr' | 'rtl' {
  const explicit = host.getAttribute('dir')?.trim().toLowerCase();
  if (explicit === 'ltr' || explicit === 'rtl') return explicit;
  if (explicit === 'auto') {
    const detected = detectDirection(host.label || host.textContent || '');
    if (detected) return detected;
  }
  const own = getChipOwnLocale(host);
  return own ? resolveDirection(own) : host.direction;
}

/** Formatted date string derived from `date`, `dateFormat`, `calendar`, and `timeZone`. */
export function getChipFormattedDate(host: WarChipHost): string | undefined {
  return formatChipDate(host.date, {
    locale: host.effectiveLocale,
    dateFormat: host.dateFormat,
    calendar: host.calendar,
    timeZone: host.timeZone,
  });
}

/** Get chip message. */
export function getChipMessage(
  host: WarChipHost,
  key: string,
  values?: MessageValues,
): string {
  const own = Object.hasOwn(host.catalog, key) ? host.catalog[key] : undefined;
  const raw =
    own === undefined
      ? chipMessages.format(key, host.effectiveLocale, values)
      : formatMessage(own, host.effectiveLocale, values);
  return host.pseudoLocale ? toPseudoLocale(raw) : raw;
}

/** Format chip count text. */
export function formatChipCountText(host: WarChipHost, value: number): string {
  if (host.currency || host.unit) {
    return formatChipQuantity(value, {
      locale: host.effectiveLocale,
      currency: host.currency,
      unit: host.unit,
      unitSystem: host.unitSystem,
      numberingSystem: host.numberingSystem,
    });
  }
  let locale = host.effectiveLocale;
  if (host.numberingSystem) {
    try {
      locale = new Intl.Locale(locale, {
        numberingSystem: host.numberingSystem,
      }).toString();
    } catch {
      /* an invalid numbering system keeps the locale default */
    }
  }
  try {
    return formatNumber(value, locale, host.numberFormat ?? {});
  } catch {
    return formatNumber(value, locale);
  }
}

/** Loads the catalog of the locale in use and reports locale or direction changes once. */
export function syncChipLocale(host: WarChipHost): void {
  const locale = host.effectiveLocale;
  const direction = getChipDirection(host);
  if (locale !== host.loadedFor) {
    host.loadedFor = locale;
    void chipMessages.load(locale).then(
      () => {
        if (host.isConnected && host.loadedFor === locale) host.requestUpdate();
      },
      () => {
        /* the English catalog stays available */
      },
    );
  }
  const key = `${locale}|${direction}`;
  const previous = host.announced;
  host.announced = key;
  if (previous !== undefined && previous !== key)
    host.emit<WarChipLocaleChange>('localechange', { locale, direction });
}
