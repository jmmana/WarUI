import { dateOrder, isoDate } from '../text-box/text-box-extras.js';
import type { MaskState, WarMaskedInputBlocks, WarMaskedInputDefinitions } from './mask-engine.js';

export interface WarMaskedInputPresetContext {
  locale: string;
  country: string;
  brand: string;
  idType: string;
  decimals: number | undefined;
  currency: string;
  unit: string;
  groups: string;
  min: number | undefined;
  max: number | undefined;
  /** Date the expiry check compares with. */
  now: Date;
}

export interface WarMaskedInputPreset {
  mask?:
    string | ((raw: string, context: WarMaskedInputPresetContext) => string);
  /** Replaces the pattern engine, for example for grouped numbers. */
  format?: (
    text: string,
    context: WarMaskedInputPresetContext,
    caret: number,
  ) => MaskState;
  definitions?: WarMaskedInputDefinitions;
  blocks?: WarMaskedInputBlocks;
  /** Message for a complete but wrong value, or an empty string. */
  validate?: (
    display: string,
    raw: string,
    context: WarMaskedInputPresetContext,
  ) => string;
  /** Typed value: a number, a `Date` or a normalised string. */
  typed?: (
    display: string,
    raw: string,
    context: WarMaskedInputPresetContext,
  ) => unknown;
  /** Invented test value. Never a real person or account. */
  sample?: string | ((context: WarMaskedInputPresetContext) => string);
  inputMode?: string;
  autocomplete?: string;
}

export const phones: Record<string, [string, string, string]> = {
  US: ['1', '(999) 999-9999', '(555) 010-0199'],
  CA: ['1', '(999) 999-9999', '(555) 010-0142'],
  CO: ['57', '999 999 9999', '300 000 0000'],
  MX: ['52', '99 9999 9999', '55 0000 0000'],
  ES: ['34', '999 99 99 99', '600 00 00 00'],
  GB: ['44', '9999 999999', '0700 900123'],
  FR: ['33', '9 99 99 99 99', '6 00 00 00 00'],
  DE: ['49', '999 99999999', '151 00000000'],
  BR: ['55', '(99) 99999-9999', '(11) 90000-0000'],
};

/** Country of an international number such as `+34 600...`. */
export function phoneCountry(text: string): string {
  const digits = text.replace(/\D/g, '');
  if (!text.trimStart().startsWith('+')) return '';
  return (
    Object.entries(phones).find(([, [code]]) => digits.startsWith(code))?.[0] ??
    ''
  );
}

/** Executes luhn. */
export function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return digits.length > 0 && sum % 10 === 0;
}

/** Executes cardBrand. */
export function cardBrand(
  raw: string,
): 'visa' | 'mastercard' | 'amex' | 'discover' | '' {
  if (/^4/.test(raw)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(raw)) return 'mastercard';
  if (/^3[47]/.test(raw)) return 'amex';
  return /^6(011|5)/.test(raw) ? 'discover' : '';
}

export const postals: Record<string, [string, string]> = {
  US: ['99999[-9999]', '00000'],
  CA: ['a9a 9a9', 'A1A 1A1'],
  GB: ['a[a]9[*] 9aa', 'AB1 2CD'],
  ES: ['<province>999', '28000'],
  CO: ['999999', '110000'],
  MX: ['99999', '06000'],
  BR: ['99999-999', '01000-000'],
  NL: ['9999 aa', '1000 AA'],
};

export const upper = { pattern: /\p{L}/u, transform: (c: string) => c.toUpperCase() };

export const identifiers: Record<
  string,
  { mask: string; sample: string; check?: (raw: string) => boolean }
> = {
  'us-ssn': {
    mask: '999-99-9999',
    sample: '000-12-3456',
  },
  'es-nif': {
    mask: '99999999-a',
    sample: '12345678-Z',
    check: (raw) =>
      'TRWAGMYFPDXBNJZSQVHLCKE'[Number(raw.slice(0, 8)) % 23] ===
      raw[8]?.toUpperCase(),
  },
  'br-cpf': {
    mask: '999.999.999-99',
    sample: '111.444.777-35',
    check: (raw) =>
      [9, 10].every((length) => {
        let sum = 0;
        for (let i = 0; i < length; i++)
          sum += Number(raw[i]) * (length + 1 - i);
        return ((sum * 10) % 11) % 10 === Number(raw[length]);
      }) && !/^(\d)\1+$/.test(raw),
  },
  'co-nit': {
    mask: '999.999.999-9',
    sample: '800.197.268-4',
    check: (raw) => {
      const weights = [41, 37, 29, 23, 19, 17, 13, 7, 3];
      const rest =
        weights.reduce((sum, w, i) => sum + w * Number(raw[i]), 0) % 11;
      return Number(raw[9]) === (rest > 1 ? 11 - rest : rest);
    },
  },
};

/** Executes separators. */
export function separators(locale: string): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(locale, {
    useGrouping: true,
  }).formatToParts(11111.1);
  return {
    group: parts.find((p) => p.type === 'group')?.value ?? ',',
    decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
  };
}

/** Groups digits while typing; `raw` is a plain number such as `-1234.5`. */
/** Scans raw amount text into sign, whole digits, fraction digits, rejected chars, and caret count. */
function parseAmountChars(text: string, group: string, decimal: string, decimals: number, caret: number, min: number | undefined) {
  let negative = false;
  let whole = '';
  let fraction: string | undefined;
  let rejected = '';
  let before = 0;
  let index = 0;
  for (const char of text) {
    let kept = false;
    if (char >= '0' && char <= '9') {
      if (fraction === undefined) whole += char;
      else if (fraction.length < decimals) fraction += char;
      else rejected += char;
      kept = true;
    } else if (char === decimal && decimals && fraction === undefined) {
      fraction = '';
      kept = true;
    } else if ((char === '-' || char === '−') && !whole && !(min !== undefined && min >= 0)) {
      negative = true;
      kept = true;
    } else if (char !== group && !/\s/.test(char)) rejected += char;
    index += char.length;
    if (kept && index <= caret) before++;
  }
  return { negative, whole, fraction, rejected, before };
}

/** Executes formatAmount. */
export function formatAmount(
  text: string,
  context: WarMaskedInputPresetContext,
  caret: number,
  decimals: number,
): MaskState {
  const { group, decimal } = separators(context.locale);
  const parsed = parseAmountChars(text, group, decimal, decimals, caret, context.min);
  const { negative, fraction } = parsed;
  let { whole, rejected, before } = parsed;
  whole = whole.replace(/^0+(?=\d)/, '');
  if (
    context.max !== undefined &&
    context.max >= 0 &&
    Number(`${whole}.${fraction ?? ''}`) > context.max
  ) {
    rejected += whole.slice(-1);
    whole = whole.slice(0, -1);
    before = Math.max(0, before - 1);
  }
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  const display =
    (negative ? '-' : '') +
    grouped +
    (fraction === undefined ? '' : decimal + fraction);
  let position = 0;
  for (let seen = 0; position < display.length && seen < before; position++)
    if (display[position] !== group) seen++;
  const raw = (negative ? '-' : '') + whole + (fraction ? `.${fraction}` : '');
  return {
    display,
    raw,
    complete: Boolean(whole || fraction),
    rejected,
    caret: position,
  };
}

/** Metres, kilograms and degrees per unit of the same kind. */
export const unitFactors: Record<string, Record<string, number>> = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048 },
  mass: { g: 0.001, kg: 1, lb: 0.45359237 },
};

/** Executes convertUnit. */
export function convertUnit(value: number, from: string, to: string): number {
  if (from === '°C' && to === '°F') return (value * 9) / 5 + 32;
  if (from === '°F' && to === '°C') return ((value - 32) * 5) / 9;
  const table = Object.values(unitFactors).find((t) => t[from] && t[to]);
  return table ? (value * table[from]!) / table[to]! : value;
}

export const amount = (sample: string): WarMaskedInputPreset => ({
  format: (text, context, caret) =>
    formatAmount(text, context, caret, context.decimals ?? 2),
  typed: (_, raw) => (raw && raw !== '-' ? Number(raw) : null),
  validate: (_, raw, { min }) =>
    min !== undefined && Number(raw) < min ? `The minimum is ${min}` : '',
  sample,
  inputMode: 'decimal',
});

export const octet = { range: [0, 255] as const, pad: false, label: 'octet' };

export const dateMask = (locale: string) =>
  dateOrder(locale)
    .mask.split(/(\W+)/)
    .map((part) => part)
    .join('');

/** Executes toDate. */
export function toDate(
  display: string,
  context: WarMaskedInputPresetContext,
): Date | null {
  const iso = isoDate(display, context.locale);
  return iso ? new Date(`${iso}T00:00:00`) : null;
}

export const time = {
  hh: { range: [0, 23] as const, label: 'hour' },
  mm: { range: [0, 59] as const, label: 'minute' },
};
