import { GridConfigError } from './config-error.js';

export type NumberParseType = 'number' | 'currency' | 'percent';

export type NumberParseErrorCode =
  'empty' | 'invalid' | 'mixed-separators' | 'ambiguous' | 'unexpected-symbol';

export interface NumberParseOptions {
  /** Defaults to 'number'. Currency and percent symbols are stripped for their own type only. */
  readonly type?: NumberParseType;
  /** ISO 4217 code of a currency column. Its symbols are stripped. */
  readonly currency?: string;
  /** Reject separators that mix locales. Defaults to false. */
  readonly strict?: boolean;
  /** Message overrides by error code, for translation. */
  readonly messages?: Readonly<Partial<Record<NumberParseErrorCode, string>>>;
}

export type NumberParseResult =
  | { readonly ok: true; readonly value: number }
  | {
      readonly ok: false;
      readonly code: NumberParseErrorCode;
      readonly message: string;
    };

export const defaultNumberParseMessages: Readonly<
  Record<NumberParseErrorCode, string>
> = {
  empty: 'Enter a number',
  invalid: 'Enter a valid number',
  'mixed-separators': 'Separators do not match the locale',
  ambiguous: 'The number is ambiguous. Check the separators',
  'unexpected-symbol': 'Remove the currency or percent symbol',
};

const zeros = [0x30, 0x660, 0x6f0, 0x966, 0x9e6, 0xe50, 0xff10];

function asciiDigits(text: string): string {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    let digit = -1;
    for (const zero of zeros) {
      if (cp >= zero && cp <= zero + 9) {
        digit = cp - zero;
        break;
      }
    }
    out += digit >= 0 ? String(digit) : ch;
  }
  return out;
}

function separators(locale: string): { group: string; decimal: string } {
  let group = ',';
  let decimal = '.';
  try {
    for (const part of new Intl.NumberFormat(locale).formatToParts(-12345.6)) {
      if (part.type === 'group') group = part.value;
      if (part.type === 'decimal') decimal = part.value;
    }
  } catch {
    throw new GridConfigError('locale', 'expected a valid BCP 47 tag');
  }
  return { group, decimal };
}

function currencySymbols(locale: string, currency: string | undefined) {
  const found = new Set<string>();
  if (!currency) return [];
  for (const display of ['symbol', 'narrowSymbol', 'code'] as const) {
    try {
      const parts = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        currencyDisplay: display,
      }).formatToParts(1);
      for (const p of parts) if (p.type === 'currency') found.add(p.value);
    } catch {
      // ignore invalid currency
    }
  }
  return [...found].sort((a, b) => b.length - a.length);
}

/**
 * Parses user input by the separators of a locale. Native digits, the Unicode
 * minus and non-breaking spaces are accepted. Ambiguous input is rejected.
 * Percent input is returned as a ratio ("25%" is 0.25).
 */
export function parseNumber(
  text: string,
  locale = 'en-US',
  options: NumberParseOptions = {},
): NumberParseResult {
  const strict = options.strict === true;
  const type = options.type ?? 'number';
  const messages = { ...defaultNumberParseMessages, ...options.messages };
  const fail = (code: NumberParseErrorCode): NumberParseResult => ({
    ok: false,
    code,
    message: messages[code],
  });
  const { group, decimal } = separators(locale);
  const groupIsSpace = /\s/u.test(group);
  let t = asciiDigits(String(text))
    .replace(/[\u200e\u200f\u061c]/g, '')
    .replace(/[\u2212\u2012\u2013]/g, '-')
    .trim();
  if (!t) return fail('empty');
  let percent = false;
  if (type === 'currency') {
    for (const symbol of currencySymbols(locale, options.currency))
      t = t.split(symbol).join('');
    t = t.replace(/\p{Sc}/gu, '');
  } else if (type === 'percent') {
    if (/[%\u066a\uff05]/u.test(t)) percent = true;
    t = t.replace(/[%\u066a\uff05]/gu, '');
    percent = true;
  } else if (/[\p{Sc}%\u066a\uff05]/u.test(t)) {
    return fail('unexpected-symbol');
  }
  t = t.trim();
  let sign = 1;
  if (t.startsWith('-')) {
    sign = -1;
    t = t.slice(1);
  } else if (t.startsWith('+')) t = t.slice(1);
  t = t.trim();
  const hadSpace = /[\s\u00a0\u202f]/u.test(t);
  if (strict && hadSpace && !groupIsSpace) return fail('mixed-separators');
  // Tokens: \u0001 decimal, \u0002 group, \u0003 foreign '.', \u0004 foreign ','.
  let tokens = '';
  for (const ch of t.replace(/[\s\u00a0\u202f]/gu, '')) {
    if (ch === decimal || ch === '\u066b') tokens += '\u0001';
    else if ((!groupIsSpace && ch === group) || ch === '\u066c')
      tokens += '\u0002';
    else if (ch === '.') tokens += '\u0003';
    else if (ch === ',') tokens += '\u0004';
    else tokens += ch;
  }
  if (!/^[0-9\u0001-\u0004]+$/.test(tokens)) return fail('invalid');
  const foreign = (tokens.match(/[\u0003\u0004]/g) ?? []).length;
  if (foreign) {
    if (strict) return fail('mixed-separators');
    if (foreign > 1 || tokens.includes('\u0001'))
      return fail('mixed-separators');
    const after = tokens.split(/[\u0003\u0004]/)[1] ?? '';
    if (after.length === 3) return fail('ambiguous');
    tokens = tokens.replace(/[\u0003\u0004]/, '\u0001');
  }
  const halves = tokens.split('\u0001');
  if (halves.length > 2) return fail('invalid');
  const whole = halves[0] ?? '';
  const fraction = halves[1] ?? '';
  if (fraction.includes('\u0002'))
    return fail(strict ? 'mixed-separators' : 'invalid');
  const segments = whole.split('\u0002');
  if (segments.length > 1) {
    segments.forEach((seg, i) => {
      const last = i === segments.length - 1;
      const ok =
        i === 0
          ? seg.length >= 1 && seg.length <= 3
          : last
            ? seg.length === 3
            : seg.length === 2 || seg.length === 3;
      if (!ok) tokens = '';
    });
    if (!tokens) return fail('ambiguous');
  }
  const digits = segments.join('');
  if (!digits && !fraction) return fail('invalid');
  let value = Number(`${digits || '0'}.${fraction || '0'}`);
  if (!Number.isFinite(value)) return fail('invalid');
  value *= sign;
  if (percent) value = Number((value / 100).toPrecision(15));
  return { ok: true, value: value === 0 ? 0 : value };
}

export interface NumberValueParserOptions extends NumberParseOptions {
  readonly locale?: string;
  /** Alias of `strict`. */
  readonly strictParsing?: boolean;
}

/** Builds a `column.valueParser` for editors, paste and filters. */
export function createNumberValueParser(
  options: NumberValueParserOptions = {},
): (text: string) => NumberParseResult {
  const locale = options.locale ?? 'en-US';
  separators(locale);
  const strict = options.strictParsing ?? options.strict ?? false;
  return (text) => parseNumber(text, locale, { ...options, strict });
}

/** Attributes an editor sets for a parse result. */
export function numberParseAria(
  result: NumberParseResult,
  errorId: string,
): { readonly invalid: boolean; readonly describedBy: string | undefined } {
  return result.ok
    ? { invalid: false, describedBy: undefined }
    : { invalid: true, describedBy: errorId };
}
