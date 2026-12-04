import { expect, test } from 'vitest';
import { abbreviateLocaleLabel, formatLocaleDate, formatLocaleNumber, pseudoLocalize, sortLocaleLabels, textDirection } from './avatar-locale.js';

test('formats locale-aware numbers, dates and numbering systems', () => {
  expect(formatLocaleNumber(1234.5, 'de-DE')).toContain(',');
  expect(formatLocaleNumber(1234.5, 'en', {}, 'arab')).not.toContain('1');
  expect(formatLocaleDate('2024-01-02T00:00:00Z', 'en', { timeZone: 'UTC' })).toContain('2024');
  expect(formatLocaleDate('invalid', 'en')).toBe('');
});

test('sorts and abbreviates without mutating and respects grapheme boundaries', () => {
  const source = ['Zulu', 'Álvaro', 'Ada'];
  expect(sortLocaleLabels(source, 'es')).toEqual(['Ada', 'Álvaro', 'Zulu']);
  expect(source[0]).toBe('Zulu');
  expect(abbreviateLocaleLabel('A👩‍👩‍👧‍👦BC', 3)).toBe('A👩‍👩‍👧‍👦…');
});

test('detects strong text direction and pseudo-localizes visible text', () => {
  expect(textDirection('123 أحمد')).toBe('rtl');
  expect(textDirection('Ada أحمد')).toBe('ltr');
  expect(textDirection('123')).toBeUndefined();
  expect(pseudoLocalize('Avatar')).toMatch(/^［.*］$/);
});
