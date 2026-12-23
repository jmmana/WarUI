import { validIban } from '../text-box/text-box-extras.js';
import { type WarMaskedInputPresetContext, type WarMaskedInputPreset, phones, luhn, cardBrand, postals, upper, identifiers, amount, octet, dateMask, toDate, time } from './mask-preset-formats.js';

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

/** Adds or extends a preset for every field on the page. */
export function registerMaskPreset(
  name: string,
  preset: WarMaskedInputPreset & { extends?: string },
): void {
  presets[name] = { ...presets[preset.extends ?? ''], ...preset };
}

export const emptyContext: WarMaskedInputPresetContext = {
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
