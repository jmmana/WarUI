import {
  detectDirection,
  resolveDirection,
} from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import {
  getValidBcp47Locale,
  formatTextAreaDate,
  formatTextAreaNumber,
  formatTextAreaQuantity,
  getNormalizedUnitSystem,
  formatTextAreaMessage,
  getTruncatedBidiMiddle,
  getAbbreviatedTextAreaLabel,
} from './text-area-i18n-helpers.js';
import {
  getSharedNumberFormatter,
  getSharedPluralRules,
} from './text-area-reliability-helpers.js';
import type { Message, MessageValues } from '@warlockcode/warui-core';
import { handleCaptureBoundaryError } from './text-area-reliability.js';
import { getLocale } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Active writing direction (`ltr` or `rtl`) resolved from `dir`, `auto`, ancestor `dir`, or `locale`. @exception default-path */
export function getResolvedDirection(host: WarTextAreaHost): 'ltr' | 'rtl' {
  const explicit = host.getAttribute('dir')?.trim().toLowerCase();
  if (explicit === 'ltr' || explicit === 'rtl') return explicit;
  if (explicit === 'auto') {
    const detected = detectDirection(
      host.value || host.label || host.placeholder || '',
    );
    if (detected) return detected;
  }
  const inherited = closestAttribute(
    host,
    'dir',
    (v) => {
      const norm = v.trim().toLowerCase();
      return norm === 'ltr' || norm === 'rtl';
    },
    false,
  )?.toLowerCase();
  if (inherited === 'ltr' || inherited === 'rtl') return inherited;
  const ownLocale =
    getValidBcp47Locale(host.locale) ??
    getValidBcp47Locale(host.getAttribute('lang'));
  if (ownLocale) return resolveDirection(ownLocale);
  return host.direction;
}

/** Formatted date string derived from `date`, `dateFormat`, `calendar`, `timeZone`, and `locale`. @exception default-path */
export function getFormattedDate(host: WarTextAreaHost): string | undefined {
  return formatTextAreaDate(host.date, {
    locale: getLocale(host),
    dateFormat: host.dateFormat,
    calendar: host.calendar,
    timeZone: host.timeZone,
    numberingSystem: host.numberingSystem,
  });
}

/** Formats a number using the active locale, `numberingSystem`, and `numberFormat`. */
export function formatNumber(
  host: WarTextAreaHost,
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  try {
    if (!host.numberingSystem && !host.numberFormat && !options) {
      return getSharedNumberFormatter(getLocale(host)).format(value);
    }
    return formatTextAreaNumber(value, {
      locale: getLocale(host),
      numberingSystem: host.numberingSystem,
      numberFormat: options ?? host.numberFormat,
    });
  } catch (err) {
    handleCaptureBoundaryError(host, 'formatNumber', err);
    return String(value);
  }
}

/** Formats an amount with configured `currency`, `unit`, `unitSystem`, and `numberingSystem`. */
export function formatQuantity(
  host: WarTextAreaHost,
  amount: number,
  options?: {
    unitDisplay?: 'short' | 'narrow' | 'long';
    currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
  },
): string {
  return formatTextAreaQuantity(amount, {
    locale: getLocale(host),
    currency: host.currency,
    unit: host.unit,
    unitSystem: getNormalizedUnitSystem(host.unitSystem),
    numberingSystem: host.numberingSystem,
    numberFormat: host.numberFormat,
    unitDisplay: options?.unitDisplay,
    currencyDisplay: options?.currencyDisplay,
  });
}

/** Formats a date or timestamp using the active locale, `calendar`, `timeZone`, and `dateFormat`. */
export function formatDateValue(
  host: WarTextAreaHost,
  value: Date | number | string,
  options?: Intl.DateTimeFormatOptions,
): string | undefined {
  return formatTextAreaDate(value, {
    locale: getLocale(host),
    dateFormat: options ?? host.dateFormat,
    calendar: host.calendar,
    timeZone: host.timeZone,
    numberingSystem: host.numberingSystem,
  });
}

/** Formats a plain, plural, or select message template using the active locale and `pluralRules`. */
export function formatMessageTemplate(
  host: WarTextAreaHost,
  template: Message,
  values: MessageValues = {},
): string {
  return formatTextAreaMessage(template, getLocale(host), values, {
    numberingSystem: host.numberingSystem,
    numberFormat: host.numberFormat,
    pluralRules: host.pluralRules,
  });
}

/** Returns the LDML plural category (`zero`, `one`, `two`, `few`, `many`, `other`) for `count`. */
export function handlePluralCategory(
  host: WarTextAreaHost,
  count: number,
): Intl.LDMLPluralRule {
  try {
    return getSharedPluralRules(getLocale(host), host.pluralRules).select(
      count,
    );
  } catch {
    return getSharedPluralRules(getLocale(host)).select(count);
  }
}

/** Shortens a label grapheme-safely using end or bidi-safe middle truncation. */
export function handleAbbreviateLabel(
  host: WarTextAreaHost,
  label: string,
  maxLength = host.abbreviate ?? 0,
  middle = false,
): string {
  if (!maxLength || maxLength <= 0) return label;
  const locale = getLocale(host);
  return middle
    ? getTruncatedBidiMiddle(label, maxLength, locale)
    : getAbbreviatedTextAreaLabel(label, maxLength, locale);
}
