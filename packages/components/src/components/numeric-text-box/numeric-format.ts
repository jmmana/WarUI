import { formatPlural } from './numeric-i18n.js';

/** The options the number formatting and parsing functions read. */
export interface NumericFormatOptions {
  locale: string;
  activeLocale: string | undefined;
  format: '' | 'decimal' | 'currency' | 'percent' | 'unit' | 'date';
  decimals: number | undefined;
  integer: boolean;
  roundingMode: 'round' | 'floor' | 'ceil' | 'trunc';
  allowNegative: boolean;
  allowedValues: number[] | undefined;
  clamp: boolean;
  min: number | undefined;
  max: number | undefined;
  prefix: string;
  suffix: string;
  numberingSystem: string;
  shortcuts: boolean;
  parser: ((text: string) => number | null) | undefined;
  formatter: ((value: number) => string) | undefined;
  allowExpressions: boolean;
  exact: string | null;
  valueType: 'number' | 'string' | 'bigint';
  currency: string;
  currencyDisplay: 'symbol' | 'code' | 'name' | 'narrowSymbol';
  unit: string;
  unitDisplay: 'short' | 'long' | 'narrow';
  notation: '' | 'standard' | 'compact' | 'scientific';
  abbreviate: boolean;
  dateFormat: 'short' | 'medium' | 'long' | 'full';
  calendar: string;
  timeZone: string;
  messageFormat: string;
}

/** Services the owner of the options provides: safe calls and the lazily loaded evaluator. */
export interface NumericHooks {
  guard<T>(run: () => T, fallback: T): T;
  expression: ((text: string) => number | null) | undefined;
}

export function separators(o: NumericFormatOptions): {
  decimal: string;
  group: string;
} {
  try {
    const parts = new Intl.NumberFormat(o.activeLocale, {
      useGrouping: true,
    }).formatToParts(11111.1);
    return {
      decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
      group: parts.find((part) => part.type === 'group')?.value ?? ',',
    };
  } catch {
    return { decimal: '.', group: ',' };
  }
}

export function roundValue(o: NumericFormatOptions, value: number): number {
  const places =
    typeof o.decimals === 'number' ? o.decimals : o.integer ? 0 : undefined;
  if (places === undefined) return value;
  const factor = 10 ** places;
  const scaled = Number((value * factor).toPrecision(15));
  const mode = {
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    trunc: Math.trunc,
  }[o.roundingMode];
  return (mode ?? Math.round)(scaled) / factor;
}

export function limitValue(o: NumericFormatOptions, value: number): number {
  let next = roundValue(o, value);
  if (!o.allowNegative && next < 0) next = Math.abs(next);
  const allowed = o.allowedValues;
  if (allowed && allowed.length > 0)
    next = allowed.reduce((best, item) =>
      Math.abs(item - next) < Math.abs(best - next) ? item : best,
    );
  if (o.clamp) {
    if (typeof o.min === 'number') next = Math.max(o.min, next);
    if (typeof o.max === 'number') next = Math.min(o.max, next);
  }
  return next;
}

/** Reads typed text into a number using the locale; null when it is not a number. */
/** Normalizes Arabic/Persian/custom numbering-system digits, minus signs, and k/m/b shortcuts. */
function normalizeLocaleDigits(o: NumericFormatOptions, input: string): { text: string; factor: number } {
  let text = input;
  text = text.replace(/[\u0660-\u0669]/g, (d) =>
    String(d.charCodeAt(0) - 0x660),
  );
  text = text.replace(/[\u06f0-\u06f9]/g, (d) =>
    String(d.charCodeAt(0) - 0x6f0),
  );
  text = text.replace(/\u2212/g, '-');
  if (o.numberingSystem) {
    try {
      const digits = new Intl.NumberFormat(`en-u-nu-${o.numberingSystem}`, {
        useGrouping: false,
      });
      for (let n = 0; n < 10; n++)
        text = text.split(digits.format(n)).join(String(n));
    } catch {
      // Unknown numbering system: the text is parsed as typed.
    }
  }
  let factor = 1;
  if (o.shortcuts) {
    const match = /^(.*?)([kmb])$/i.exec(text);
    if (match?.[1] && match[2]) {
      factor = { k: 1e3, m: 1e6, b: 1e9 }[match[2].toLowerCase()] ?? 1;
      text = match[1].trim();
    }
  }
  text = text.replace(/[%\p{Sc}\s\u00a0\u202f\p{L}]/gu, '');
  return { text, factor };
}

/** Resolves locale decimal and grouping separators into a standard dot-decimal string. */
function normalizeDecimalMarks(o: NumericFormatOptions, raw: string): string | null {
  let text = raw;
  const { decimal, group } = separators(o);
  const hasDot = text.includes('.');
  const hasComma = text.includes(',');
  if (hasDot && hasComma) {
    const last = Math.max(text.lastIndexOf('.'), text.lastIndexOf(','));
    const point = text[last] ?? '.';
    text = text.split(point === '.' ? ',' : '.').join('');
    text = text.replace(point, '.');
  } else if (hasDot || hasComma) {
    const mark = hasDot ? '.' : ',';
    const count = text.split(mark).length - 1;
    // Repeated marks are only valid as digit grouping (also 12,34,567).
    const grouped = new RegExp(
      `^[+-]?\\d{1,3}(\\${mark}\\d{2,3})*\\${mark}\\d{3}$`,
    );
    if (count > 1 && !grouped.test(text)) return null;
    if (count > 1 || (mark === group && o.locale && mark !== decimal))
      text = text.split(mark).join('');
    else text = text.replace(mark, '.');
  }
  return text;
}

export function parseText(
  o: NumericFormatOptions,
  hooks: NumericHooks,
  input: string,
): number | null {
  const parser = o.parser;
  if (parser) return hooks.guard(() => parser(input), null);
  let text = input.trim();
  if (o.format === 'date') {
    const time = Date.parse(text);
    return Number.isNaN(time) ? null : time;
  }
  if (o.prefix && text.startsWith(o.prefix)) text = text.slice(o.prefix.length);
  if (o.suffix && text.endsWith(o.suffix))
    text = text.slice(0, -o.suffix.length);
  if (o.allowExpressions && hooks.expression) {
    const body = text.replace(/^=/, '');
    if (/[()*/^%]|\d\s*[-+]\s*[\d(.]|[A-Za-z]\(/.test(body))
      return hooks.expression(body);
  }
  const norm = normalizeLocaleDigits(o, text);
  text = norm.text;
  const factor = norm.factor;
  if (!text) return null;
  const dotted = normalizeDecimalMarks(o, text);
  if (dotted === null) return null;
  text = dotted;
  if (!o.allowNegative) text = text.replace(/^-/, '');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(text)) return null;
  let parsed = Number(text) * factor;
  if (o.format === 'percent') parsed /= 100;
  return Number(parsed.toPrecision(15));
}

export function editText(
  o: NumericFormatOptions,
  value: number | null,
): string {
  if (value === null) return '';
  if (o.format === 'date') return new Date(value).toISOString().slice(0, 10);
  if (o.exact !== null && o.valueType !== 'number') return o.exact;
  const shown =
    o.format === 'percent' ? Number((value * 100).toPrecision(15)) : value;
  const text = String(shown);
  return o.locale ? text.replace('.', separators(o).decimal) : text;
}

/** Formats a number the way the field shows it when it is not focused. */
export function displayValue(
  o: NumericFormatOptions,
  hooks: NumericHooks,
  value: number | null,
): string {
  if (value === null) return '';
  const text = plainText(o, hooks, value);
  return o.messageFormat
    ? formatPlural(o.messageFormat, value, o.activeLocale).replace(
        '{value}',
        text,
      )
    : text;
}

export function dateText(o: NumericFormatOptions, value: number): string {
  try {
    return new Intl.DateTimeFormat(o.activeLocale, {
      dateStyle: o.dateFormat,
      ...(o.calendar ? { calendar: o.calendar } : {}),
      timeZone: o.timeZone || 'UTC',
    }).format(value);
  } catch {
    return new Date(value).toISOString().slice(0, 10);
  }
}

export function plainText(o: NumericFormatOptions, hooks: NumericHooks, value: number): string {
  const formatter = o.formatter;
  if (formatter) return hooks.guard(() => formatter(value), String(value));
  if (o.exact !== null && o.valueType !== 'number')
    return `${o.prefix}${o.exact}${o.suffix}`;
  if (o.format === 'date') return `${o.prefix}${dateText(o, value)}${o.suffix}`;
  const styled =
    o.format ||
    o.activeLocale ||
    o.notation ||
    o.abbreviate ||
    o.numberingSystem;
  let text = String(value);
  if (styled) {
    try {
      const style = o.format || 'decimal';
      const digits =
        typeof o.decimals === 'number'
          ? {
              minimumFractionDigits: o.decimals,
              maximumFractionDigits: o.decimals,
            }
          : o.format === 'currency'
            ? {}
            : { maximumFractionDigits: 20 };
      text = new Intl.NumberFormat(o.activeLocale, {
        style,
        ...(style === 'currency'
          ? { currency: o.currency, currencyDisplay: o.currencyDisplay }
          : {}),
        ...(style === 'unit'
          ? { unit: o.unit, unitDisplay: o.unitDisplay }
          : {}),
        ...(o.notation || o.abbreviate
          ? { notation: o.notation || 'compact' }
          : {}),
        ...(o.numberingSystem ? { numberingSystem: o.numberingSystem } : {}),
        ...digits,
      }).format(value);
    } catch {
      text = String(value);
    }
  } else if (typeof o.decimals === 'number') {
    text = value.toFixed(o.decimals);
  }
  return `${o.prefix}${text}${o.suffix}`;
}
