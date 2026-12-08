/** Ready-made formats of WarMaskedInput. Every rule is bundled; nothing is sent anywhere. */
import { dateOrder, isoDate, validIban } from '../text-box/text-box-extras.js';
import type {
  MaskState,
  WarMaskedInputBlocks,
  WarMaskedInputDefinitions,
} from './mask-engine.js';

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

const phones: Record<string, [string, string, string]> = {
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

export function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return digits.length > 0 && sum % 10 === 0;
}

export function cardBrand(
  raw: string,
): 'visa' | 'mastercard' | 'amex' | 'discover' | '' {
  if (/^4/.test(raw)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(raw)) return 'mastercard';
  if (/^3[47]/.test(raw)) return 'amex';
  return /^6(011|5)/.test(raw) ? 'discover' : '';
}

const postals: Record<string, [string, string]> = {
  US: ['99999[-9999]', '00000'],
  CA: ['a9a 9a9', 'A1A 1A1'],
  GB: ['a[a]9[*] 9aa', 'AB1 2CD'],
  ES: ['<province>999', '28000'],
  CO: ['999999', '110000'],
  MX: ['99999', '06000'],
  BR: ['99999-999', '01000-000'],
  NL: ['9999 aa', '1000 AA'],
};

const upper = { pattern: /\p{L}/u, transform: (c: string) => c.toUpperCase() };

const identifiers: Record<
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

function separators(locale: string): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(locale, {
    useGrouping: true,
  }).formatToParts(11111.1);
  return {
    group: parts.find((p) => p.type === 'group')?.value ?? ',',
    decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
  };
}

/** Groups digits while typing; `raw` is a plain number such as `-1234.5`. */
export function formatAmount(
  text: string,
  context: WarMaskedInputPresetContext,
  caret: number,
  decimals: number,
): MaskState {
  const { group, decimal } = separators(context.locale);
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
    } else if (
      (char === '-' || char === '−') &&
      !whole &&
      !(context.min !== undefined && context.min >= 0)
    ) {
      negative = true;
      kept = true;
    } else if (char !== group && !/\s/.test(char)) rejected += char;
    index += char.length;
    if (kept && index <= caret) before++;
  }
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
const unitFactors: Record<string, Record<string, number>> = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048 },
  mass: { g: 0.001, kg: 1, lb: 0.45359237 },
};

export function convertUnit(value: number, from: string, to: string): number {
  if (from === '°C' && to === '°F') return (value * 9) / 5 + 32;
  if (from === '°F' && to === '°C') return ((value - 32) * 5) / 9;
  const table = Object.values(unitFactors).find((t) => t[from] && t[to]);
  return table ? (value * table[from]!) / table[to]! : value;
}

const amount = (sample: string): WarMaskedInputPreset => ({
  format: (text, context, caret) =>
    formatAmount(text, context, caret, context.decimals ?? 2),
  typed: (_, raw) => (raw && raw !== '-' ? Number(raw) : null),
  validate: (_, raw, { min }) =>
    min !== undefined && Number(raw) < min ? `The minimum is ${min}` : '',
  sample,
  inputMode: 'decimal',
});

const octet = { range: [0, 255] as const, pad: false, label: 'octet' };

const dateMask = (locale: string) =>
  dateOrder(locale)
    .mask.split(/(\W+)/)
    .map((part) => part)
    .join('');

function toDate(
  display: string,
  context: WarMaskedInputPresetContext,
): Date | null {
  const iso = isoDate(display, context.locale);
  return iso ? new Date(`${iso}T00:00:00`) : null;
}

const time = {
  hh: { range: [0, 23] as const, label: 'hour' },
  mm: { range: [0, 59] as const, label: 'minute' },
};

export const presets: Record<string, WarMaskedInputPreset> = {
  phone: {
    mask: (_, context) => (phones[context.country] ?? phones['US']!)[1],
    sample: (context) => (phones[context.country] ?? phones['US']!)[2],
    validate: (display, _, context) =>
      display.length < (phones[context.country] ?? phones['US']!)[1].length
        ? 'The number is too short'
        : '',
    typed: (_, raw, context) =>
      `+${(phones[context.country] ?? phones['US']!)[0]}${raw}`,
    inputMode: 'tel',
    autocomplete: 'tel-national',
  },
  date: {
    mask: (_, context) => dateMask(context.locale),
    validate: (display, _, context) =>
      toDate(display, context) ? '' : 'That date does not exist',
    typed: (display, _, context) => toDate(display, context),
    sample: (context) =>
      new Intl.DateTimeFormat(context.locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(2000, 0, 31)),
    inputMode: 'numeric',
  },
  time: {
    mask: '<hh>:<mm>',
    blocks: time,
    typed: (display) => display,
    sample: '09:30',
    inputMode: 'numeric',
  },
  datetime: {
    mask: (_, context) => `${dateMask(context.locale)} <hh>:<mm>`,
    blocks: time,
    validate: (display, _, context) =>
      toDate(display.split(' ')[0] ?? '', context)
        ? ''
        : 'That date does not exist',
    typed: (display, _, context) => {
      const [day = '', clock = ''] = display.split(' ');
      const date = toDate(day, context);
      const [h, m] = clock.split(':').map(Number);
      date?.setHours(h ?? 0, m ?? 0);
      return date;
    },
    sample: (context) =>
      `${presets['date']!.sample instanceof Function ? presets['date']!.sample(context) : ''} 09:30`,
    inputMode: 'numeric',
  },
  card: {
    mask: (raw) =>
      cardBrand(raw) === 'amex' ? '9999 999999 99999' : '9999 9999 9999 9999',
    validate: (_, raw) => (luhn(raw) ? '' : 'The card number is not valid'),
    sample: '4111 1111 1111 1111',
    inputMode: 'numeric',
    autocomplete: 'cc-number',
  },
  expiry: {
    mask: '<month>/99',
    blocks: { month: { range: [1, 12], label: 'month' } },
    validate: (_, raw, { now }) => {
      const month = Number(raw.slice(0, 2));
      const year = 2000 + Number(raw.slice(2));
      return year * 12 + month >= now.getFullYear() * 12 + now.getMonth() + 1
        ? ''
        : 'The card has expired';
    },
    sample: '12/40',
    inputMode: 'numeric',
    autocomplete: 'cc-exp',
  },
  cvc: {
    mask: (_, { brand }) => (brand === 'amex' ? '9999' : '999'),
    sample: ({ brand }) => (brand === 'amex' ? '1234' : '123'),
    inputMode: 'numeric',
    autocomplete: 'cc-csc',
  },
  iban: {
    mask: 'aa99 ****[ ****][ ****][ ****][ ****][ ****][ ****][ **]',
    definitions: {
      a: upper,
      '*': {
        pattern: /[A-Z\d]/,
        transform: (c) => c.toUpperCase(),
        label: 'letter or digit',
      },
    },
    validate: (display, _, { country }) =>
      country && !display.startsWith(country)
        ? `Expected an IBAN from ${country}`
        : validIban(display)
          ? ''
          : 'The IBAN check digits are wrong',
    typed: (display) => display.replace(/\s/g, ''),
    sample: 'GB82 WEST 1234 5698 7654 32',
  },
  id: {
    mask: (_, { idType }) =>
      (identifiers[idType] ?? identifiers['us-ssn']!).mask,
    definitions: { a: upper },
    validate: (_, raw, { idType }) =>
      identifiers[idType]?.check?.(raw) === false
        ? 'The check digit does not match'
        : '',
    sample: ({ idType }) =>
      (identifiers[idType] ?? identifiers['us-ssn']!).sample,
  },
  postal: {
    mask: (_, { country }) => (postals[country] ?? postals['US']!)[0],
    definitions: { a: upper },
    blocks: { province: { range: [1, 52], label: 'province' } },
    sample: ({ country }) => (postals[country] ?? postals['US']!)[1],
    autocomplete: 'postal-code',
  },
  number: amount('1234.5'),
  currency: amount('1234.50'),
  unit: amount('12.5'),
  hex: {
    mask: '\\#hhhhhh',
    definitions: {
      h: {
        pattern: /[\dA-F]/,
        transform: (c) => c.toUpperCase(),
        label: 'hex digit',
      },
    },
    sample: `#${'1D4ED8'}`,
  },
  ipv4: {
    mask: '<o>.<o>.<o>.<o>',
    blocks: { o: octet },
    format: undefined,
    validate: (display) =>
      /^(\d{1,3}\.){3}\d{1,3}$/.test(display) &&
      display.split('.').every((part) => Number(part) <= 255)
        ? ''
        : 'Enter four numbers from 0 to 255',
    sample: '192.0.2.10',
    inputMode: 'decimal',
  },
  mac: {
    mask: 'hh:hh:hh:hh:hh:hh',
    definitions: {
      h: {
        pattern: /[\dA-F]/,
        transform: (c) => c.toUpperCase(),
        label: 'hex digit',
      },
    },
    sample: '00:00:5E:00:53:01',
  },
  semver: {
    mask: '9{1,4}.9{1,4}.9{1,4}[-*{1,12}]',
    sample: '1.4.0-beta',
  },
  serial: {
    mask: (_, { groups }) =>
      groups
        .split('-')
        .map((n) => `k{${Number(n) || 4}}`)
        .join('-'),
    // 0, O, 1 and I are left out because they are easy to confuse.
    definitions: {
      k: {
        pattern: /[A-HJ-NP-Z2-9]/,
        transform: (c) => c.toUpperCase(),
        label: 'letter or digit',
      },
    },
    typed: (display) => display.replace(/-/g, ''),
    sample: ({ groups }) =>
      groups
        .split('-')
        .map((n) => 'ABCDEFGH'.slice(0, Number(n) || 4))
        .join('-'),
  },
};

// IPv4 octets are variable width, which a fixed pattern cannot express.
presets['ipv4']!.format = (text, _, caret) => {
  let display = '';
  let rejected = '';
  let position = 0;
  let index = 0;
  for (const char of text) {
    const parts = display.split('.');
    const last = parts.at(-1)!;
    if (/\d/.test(char)) {
      if (Number(last + char) <= 255 && last.length < 3) display += char;
      else if (parts.length < 4) display += `.${char}`;
      else rejected += char;
    } else if (char === '.' && last && parts.length < 4) display += '.';
    else rejected += char;
    index += char.length;
    if (index <= caret) position = display.length;
  }
  return {
    display,
    raw: display.replace(/\./g, ''),
    complete: /^(\d{1,3}\.){3}\d{1,3}$/.test(display),
    rejected,
    caret: position,
  };
};

/** Adds or extends a preset for every field on the page. */
export function registerMaskPreset(
  name: string,
  preset: WarMaskedInputPreset & { extends?: string },
): void {
  presets[name] = { ...presets[preset.extends ?? ''], ...preset };
}

const emptyContext: WarMaskedInputPresetContext = {
  locale: 'en-US',
  country: '',
  brand: '',
  idType: 'us-ssn',
  decimals: undefined,
  currency: 'USD',
  unit: '',
  groups: '4-4-4',
  min: undefined,
  max: undefined,
  now: new Date(),
};

/** An invented value that fits the preset, for demos and tests. */
export function sampleValue(
  name: string,
  context: Partial<WarMaskedInputPresetContext> = {},
): string {
  const sample = presets[name]?.sample;
  return typeof sample === 'function'
    ? sample({ ...emptyContext, ...context })
    : (sample ?? '');
}
