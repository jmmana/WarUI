import type { Messages, MessageValues } from '@warlockcode/warui-core';
import { pseudoLocalizeText } from './pseudo-localize.js';

/** The locale options a component must expose for `formatLocaleValue` (some are private on the component). */
export interface LocaleFormatHost {
  language: string;
  calendar: string;
  timeZone: string;
  numberingSystem: string;
  currency: string;
  unit: string;
  unitSystem: string;
  abbreviate: boolean;
  dateFormat: Intl.DateTimeFormatOptions | null;
  numberFormat: Intl.NumberFormatOptions | null;
}

/**
 * Formats a `Date` or a number with the host's locale options; any other value gives its text, or ''.
 * Throws when a locale or an option is invalid: the caller decides how to report it.
 */
export function formatLocaleValue(host: object, value: unknown): string {
  const h = host as LocaleFormatHost;
  const numbering = h.numberingSystem || undefined;
  if (value instanceof Date)
    return new Intl.DateTimeFormat(h.language, {
      calendar: h.calendar || undefined,
      numberingSystem: numbering,
      timeZone: h.timeZone || undefined,
      ...(h.dateFormat ?? { dateStyle: 'medium' }),
    }).format(value);
  if (typeof value === 'number') {
    let amount = value;
    let unit = h.unit;
    if (unit === 'kilometer' && h.unitSystem === 'imperial') {
      amount = value * 0.621371;
      unit = 'mile';
    }
    return new Intl.NumberFormat(h.language, {
      numberingSystem: numbering,
      ...(h.currency
        ? { style: 'currency', currency: h.currency }
        : unit
          ? { style: 'unit', unit, maximumFractionDigits: 1 }
          : {}),
      ...(h.abbreviate ? { notation: 'compact' } : {}),
      ...(h.numberFormat ?? {}),
    }).format(amount);
  }
  return typeof value === 'string' ? value : '';
}

/**
 * The text of a message key: the component's own override wins, otherwise the catalogue text for the
 * language; `{name}` placeholders are filled and, in pseudo-locale mode, the text is expanded and accented.
 */
export function messageText(
  catalog: Messages,
  key: string,
  language: string,
  own: string | undefined,
  values: MessageValues,
  pseudoLocale: boolean,
): string {
  let text = own === undefined ? catalog.format(key, language, values) : own;
  if (own !== undefined)
    for (const [name, value] of Object.entries(values))
      text = text.split(`{${name}}`).join(String(value));
  return pseudoLocale
    ? pseudoLocalizeText(text, { expand: true, accent: true })
    : text;
}
