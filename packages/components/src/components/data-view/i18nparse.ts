import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { getResolvedLocale } from './i18n.js';

export type ParseResult<T> =
  | { ok: true; value: T }
  | {
      ok: false;
      error: 'format.parseNumber' | 'format.parseDate' | 'format.parseRange';
      input: string;
    };

interface ParseHost extends HTMLElement {
  locale?: string;
}

const NATIVE_ZERO: Record<string, number> = {
  arab: 0x660,
  arabext: 0x6f0,
  deva: 0x966,
  beng: 0x9e6,
  thai: 0xe50,
  fullwide: 0xff10,
};

/** Converts digits of supported numbering systems to ASCII. */
export function toLatinDigits(text: string): string {
  let out = '';
  for (const char of text) {
    const code = char.codePointAt(0)!;
    const zero = Object.values(NATIVE_ZERO).find(
      (z) => code >= z && code < z + 10,
    );
    out += zero === undefined ? char : String(code - zero);
  }
  return out;
}

/** Decimal and group separators of a locale, from formatToParts. */
export function separators(locale: string): { decimal: string; group: string } {
  const parts = new Intl.NumberFormat(locale, {
    useGrouping: true,
  }).formatToParts(-12345.6);
  return {
    decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
    group: parts.find((p) => p.type === 'group')?.value ?? ',',
  };
}

/** Parses a localized number. Strict rejects stray text; lenient ignores spaces and currency symbols. */
export function parseNumber(
  text: string,
  locale: string,
  strict = true,
): ParseResult<number> {
  const { decimal, group } = separators(locale);
  let value = toLatinDigits(text.trim()).replace(/[‎‏؜]/g, '');
  const negative = /^[-−(]/.test(value) || /-$/.test(value);
  value = value.replace(/[-−()]/g, '');
  if (!strict) value = value.replace(/[^\d.,\s  ’']/g, '');
  value = value
    .split(group === ' ' || group === ' ' ? /[   ]/ : group)
    .join('');
  if (group === '’') value = value.replace(/'/g, '');
  value = value.replace(decimal, '.');
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(value.trim()))
    return { ok: false, error: 'format.parseNumber', input: text };
  const number = Number(value) * (negative ? -1 : 1);
  return Number.isFinite(number)
    ? { ok: true, value: number }
    : { ok: false, error: 'format.parseNumber', input: text };
}

/** Field order of a locale's short date: DMY, MDY or YMD. */
export function dateOrder(locale: string): ('year' | 'month' | 'day')[] {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'UTC',
  })
    .formatToParts(new Date(Date.UTC(2001, 10, 22)))
    .map((p) => p.type)
    .filter(
      (t): t is 'year' | 'month' | 'day' =>
        t === 'year' || t === 'month' || t === 'day',
    );
}

/** Parses a localized date into an ISO day key using the locale field order. */
export function parseDate(text: string, locale: string): ParseResult<string> {
  const numbers = toLatinDigits(text).match(/\d+/g);
  const order = dateOrder(locale);
  if (!numbers || numbers.length !== 3)
    return { ok: false, error: 'format.parseDate', input: text };
  const fields: Record<string, number> = {};
  order.forEach((name, i) => (fields[name] = Number(numbers[i])));
  let year = fields.year!;
  if (numbers[order.indexOf('year')]!.length <= 2)
    year += year < 70 ? 2000 : 1900;
  const date = new Date(Date.UTC(year, fields.month! - 1, fields.day!));
  const valid =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === fields.month! - 1 &&
    date.getUTCDate() === fields.day!;
  return valid
    ? { ok: true, value: date.toISOString().slice(0, 10) }
    : { ok: false, error: 'format.parseDate', input: text };
}

/** Parses facet input and emits war-validation-error with a message key on failure. */
export function parseValue(
  host: ParseHost,
  kind: 'number' | 'date',
  text: string,
  options: { strict?: boolean } = {},
): ParseResult<number | string> {
  const locale = host.locale || getResolvedLocale(host as never);
  const result =
    kind === 'number'
      ? parseNumber(text, locale, options.strict ?? true)
      : parseDate(text, locale);
  if (!result.ok)
    host.dispatchEvent(
      new CustomEvent('war-validation-error', {
        detail: {
          kind,
          input: text,
          key: result.error,
          message:
            dataViewFeatures.getMessage?.(host as never, result.error, {
              input: text,
            }) ?? result.error,
        },
        bubbles: true,
        composed: true,
      }),
    );
  return result;
}

registerDataViewFeatures({ parseValue: parseValue });
