import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createNumberValueParser,
  numberParseAria,
  parseNumber,
} from './number-parse.js';

const val = (t: string, l: string, o = {}) => {
  const r = parseNumber(t, l, o);
  return r.ok ? r.value : r.code;
};

it('parses French input with narrow and plain spaces', () => {
  expect(val('1 234,5', 'fr-FR')).toBe(1234.5);
  expect(val('1\u202f234,5', 'fr-FR')).toBe(1234.5);
  expect(val('1\u00a0234,5', 'fr-FR')).toBe(1234.5);
});

it('reads 1.234 as 1234 in de-DE and rejects ambiguity', () => {
  expect(val('1.234', 'de-DE')).toBe(1234);
  expect(val('1.23', 'de-DE')).toBe('ambiguous');
  expect(val('1.234', 'fr-FR')).toBe('ambiguous');
  expect(val('1.5', 'fr-FR')).toBe(1.5);
});

it('accepts native digits and unicode minus and plus', () => {
  expect(val('\u0661\u066c\u0662\u0663\u0664\u066b\u0665', 'ar-EG')).toBe(
    1234.5,
  );
  expect(val('\u0967\u0968\u0969', 'hi-IN')).toBe(123);
  expect(val('\u22125', 'en-US')).toBe(-5);
  expect(val('+5', 'en-US')).toBe(5);
});

it('strips currency and percent per type', () => {
  expect(val('€1 234,5', 'fr-FR', { type: 'currency', currency: 'EUR' })).toBe(
    1234.5,
  );
  expect(val('$1,234.50', 'en-US', { type: 'currency', currency: 'USD' })).toBe(
    1234.5,
  );
  expect(val('25%', 'en-US', { type: 'percent' })).toBe(0.25);
  expect(val('$5', 'en-US')).toBe('unexpected-symbol');
});

it('strict mode rejects mixed separators', () => {
  expect(val('1,234.5', 'de-DE', { strict: true })).toBe('mixed-separators');
  expect(val('1.5', 'fr-FR', { strict: true })).toBe('mixed-separators');
  expect(val('1,5', 'fr-FR', { strict: true })).toBe(1.5);
  expect(val('1 234,5', 'de-DE', { strict: true })).toBe('mixed-separators');
});

it('rejects empty and invalid text', () => {
  expect(val('  ', 'en-US')).toBe('empty');
  expect(val('abc', 'en-US')).toBe('invalid');
  expect(val('1,2,3', 'de-DE')).toBe('invalid');
});

it('round-trips formatted values', () => {
  for (const locale of [
    'en-US',
    'de-DE',
    'fr-FR',
    'ar-EG',
    'hi-IN',
    'sv-SE',
    'ja-JP',
  ])
    for (const v of [0, 0.5, 1234.5, -9876543.21, 1000000]) {
      const text = new Intl.NumberFormat(locale, {
        maximumFractionDigits: 3,
      }).format(v);
      expect(val(text, locale, { strict: true })).toBe(v);
    }
  const text = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(1234.5);
  expect(
    val(text, 'fr-FR', { type: 'currency', currency: 'EUR', strict: true }),
  ).toBe(1234.5);
});

it('wires aria and validates the locale', () => {
  const parse = createNumberValueParser({
    locale: 'de-DE',
    strictParsing: true,
  });
  expect(numberParseAria(parse('x'), 'err')).toEqual({
    invalid: true,
    describedBy: 'err',
  });
  expect(numberParseAria(parse('1,5'), 'err')).toEqual({
    invalid: false,
    describedBy: undefined,
  });
  expect(() => parseNumber('1', 'not a locale!')).toThrow(GridConfigError);
});
