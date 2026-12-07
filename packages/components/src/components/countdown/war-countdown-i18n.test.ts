import { expect, test } from 'vitest';
import * as i from './countdown-i18n.js';

test('COUN-A07-F01 direction and arrow keys', () => {
  expect(i.directionOf('ar-EG')).toBe('rtl');
  expect(i.directionOf('es')).toBe('ltr');
  expect(i.arrowStep('ArrowRight', 'rtl')).toBe(-1);
  expect(i.arrowStep('ArrowRight', 'ltr')).toBe(1);
});
test('COUN-A07-F02 missing keys fall back', () => {
  const cat = { en: { a: 'A', b: 'B' }, es: { a: 'Á' } };
  expect(i.translate(cat, 'es-MX', 'a')).toBe('Á');
  expect(i.translate(cat, 'es', 'b')).toBe('B');
  expect(i.translate(cat, 'es', 'zz')).toBe('zz');
});
test('COUN-A07-F03 numbers by locale, compact and fallback', () => {
  expect(i.formatNumber(1234.5, 'de')).toBe('1.234,5');
  expect(i.formatCompact(1500, 'en')).toBe('1.5K');
  expect(i.formatNumber(1234.5, 'not a locale!')).toBe('1,234.5');
});
test('COUN-A07-F04 dates with a time zone', () => {
  const ms = Date.UTC(2026, 0, 5, 12, 0, 0);
  expect(i.formatDate(ms, 'en', { timeZone: 'UTC' })).toContain('2026');
  expect(i.formatDate(ms, 'en', { timeZone: 'Nope/Zone' })).toContain('2026');
});
test('COUN-A07-F05 bidi isolation by label direction', () => {
  expect(i.isolateBidi('Sale')).toBe('⁦Sale⁩');
  expect(i.isolateBidi('שלום')[0]).toBe('⁧');
});
test('COUN-A07-F06 native digits convert back', () => {
  const native = i.nativeDigits(1234, 'arab');
  expect(native).not.toBe('1,234');
  expect(i.normaliseDigits(native)).toMatch(/^1.234$/);
  expect(i.normaliseDigits('١٢')).toBe('12');
});
test('COUN-A07-F07 plural categories and validation', () => {
  const t = { one: '{count} day', other: '{count} days' };
  expect(i.pluralMessage(t, 1, 'en')).toBe('1 day');
  expect(i.pluralMessage(t, 3, 'en')).toBe('3 days');
  expect(i.validatePlural({ one: 'day' })).toHaveLength(2);
});
test('COUN-A07-F08 switching locale changes direction and text', () => {
  expect(i.directionOf('he')).not.toBe(i.directionOf('en'));
  expect(i.formatNumber(1.5, 'es')).toBe('1,5');
});
test('COUN-A07-F09 currency and unit', () => {
  expect(i.formatCurrency(5, 'en', 'USD')).toBe('$5.00');
  expect(i.formatUnit(3, 'en', 'day')).toBe('3 days');
});
test('COUN-A07-F10 locale sorting', () => {
  expect(i.sortLabels(['z', 'ä', 'a'], 'de')).toEqual(['a', 'ä', 'z']);
});
test('COUN-A07-F11 pseudo-locale expands and marks', () => {
  const p = i.pseudoLocalise('Hello');
  expect(p.length).toBeGreaterThan('Hello'.length);
  expect(i.markUntranslated('x')).toContain('x');
});
test('COUN-A07-F12 vertical modes', () => {
  expect(i.verticalStyle('vertical-rl')['writing-mode']).toBe('vertical-rl');
  expect(i.verticalStyle('horizontal-tb')['text-orientation']).toBeUndefined();
});
