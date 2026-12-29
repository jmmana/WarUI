/** Numbers as a locale writes and reads them. */
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { devWarn } from '../../base/dev-warn.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';

type Format = WarPropertyDescriptor['numberFormat'];

/** The formatter of the options; a plain one when they are not supported. */
export function getNumberFormat(
  locale: string,
  options: Format = {},
): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: options.style ? undefined : 20,
      ...options,
    });
  } catch {
    devWarn('war-property-grid', `Unsupported number format in "${locale}".`);
    return new Intl.NumberFormat(locale);
  }
}

/** The long name of a unit or a currency, for who listens. */
export function formatSpokenNumber(
  value: number,
  locale: string,
  options: Format = {},
): string | undefined {
  const { style } = options;
  if (style !== 'currency' && style !== 'unit') return undefined;
  const long =
    style === 'currency'
      ? { currencyDisplay: 'name' as const }
      : { unitDisplay: 'long' as const };
  return getNumberFormat(locale, { ...options, ...long }).format(value);
}

/** The marks of a format: digits system, group and decimal. */
function getMarks(format: Intl.NumberFormat) {
  const parts =
    format.resolvedOptions().style === 'percent'
      ? format.formatToParts(-12345.678)
      : format.formatToParts(-1234567.5);
  const plain = new Intl.NumberFormat(format.resolvedOptions().locale);
  const marks = plain.formatToParts(-1234567.5);
  const find = (type: string) =>
    (
      parts.find((one) => one.type === type) ??
      marks.find((one) => one.type === type)
    )?.value ?? '';
  return {
    group: find('group'),
    decimal: find('decimal') || '.',
    affixes: parts
      .filter((one) => /currency|unit|percentSign|compact/.test(one.type))
      .map((one) => one.value),
  };
}

const MARKS = /[\u061C\u200E\u200F]/g;

/** True when groups have the sizes of the locale: 3, or 2 before the last. */
function isGrouped(whole: string, group: string): boolean {
  const [first, ...rest] = whole.split(group);
  if (!rest.length) return true;
  const last = rest.pop()!;
  return (
    last.length === 3 &&
    /^\d{1,3}$/.test(first!) &&
    (rest.every((one) => one.length === 3) ||
      rest.every((one) => one.length === 2))
  );
}

/** The text without its symbols, with ASCII digits, signs and exponent. */
function parsePlain(text: string, affixes: readonly string[]): string {
  let plain = text.replace(MARKS, '');
  for (const affix of affixes) plain = plain.replaceAll(affix, '');
  return normalizeDigits(plain)
    .replace(/[\u2212\u2013]/g, '-')
    .replace(/٪|%/g, '')
    .trim();
}

export interface ParseRules {
  readonly options?: Format;
  /** `false` refuses Latin digits where the locale writes its own. */
  readonly acceptLatinDigits?: boolean;
}

/** The number a text means in a locale; `NaN` when it is not clear. */
export function parseNumber(
  text: string,
  locale: string,
  { options = {}, acceptLatinDigits = true }: ParseRules = {},
): number {
  const format = getNumberFormat(locale, options);
  const system = format.resolvedOptions().numberingSystem;
  if (!acceptLatinDigits && system !== 'latn' && /\d/.test(text)) return NaN;
  const scripts = new Set(
    (text.match(/\p{Nd}/gu) ?? []).map((one) => one.codePointAt(0)! >> 4),
  );
  if (scripts.size > 1) return NaN;
  const marks = getMarks(format);
  let plain = parsePlain(text, marks.affixes);
  // Spaces of any width stand for one another.
  const isSpaced = /^\s$/u.test(marks.group);
  if (isSpaced) plain = plain.replace(/\s/gu, marks.group);
  // Arabic marks, which some keyboards of those locales write.
  plain = plain.replaceAll('٫', marks.decimal).replaceAll('٬', marks.group);
  const [mantissa, exponent, extra] = plain.split(/e/i);
  const [whole = '', fraction, more] = mantissa!.split(marks.decimal);
  if (extra !== undefined || more !== undefined) return NaN;
  const digits = whole.replace(/^[+-]/, '').trim();
  if (marks.group && !isGrouped(digits, marks.group)) return NaN;
  const sign = whole.startsWith('-') ? '-' : '';
  const joined = marks.group ? digits.replaceAll(marks.group, '') : digits;
  const tail = fraction?.trim();
  const written = `${joined}${tail === undefined ? '' : `.${tail}`}`;
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(written)) return NaN;
  if (exponent !== undefined && !/^[+-]?\d+$/.test(exponent)) return NaN;
  const value = Number(`${sign}${written}e${exponent ?? 0}`);
  return options.style === 'percent'
    ? Number((value / 100).toPrecision(15))
    : value;
}
