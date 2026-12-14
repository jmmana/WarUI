import { describe, expect, it } from 'vitest';
import { createPluralizer, pluralize } from './plural-rules.js';

describe('plural rules', () => {
  const en = { one: '{count} row selected', other: '{count} rows selected' };
  it('uses one and other in English', () => {
    expect(pluralize(1, en, 'en')).toBe('1 row selected');
    expect(pluralize(0, en, 'en')).toBe('0 rows selected');
    expect(pluralize(1200, en, 'en')).toBe('1,200 rows selected');
  });
  it('uses few and many in Russian and falls back to other', () => {
    const ru = {
      one: '{count} строка',
      few: '{count} строки',
      many: '{count} строк',
      other: '{count} строки',
    };
    expect(pluralize(1, ru, 'ru')).toBe('1 строка');
    expect(pluralize(3, ru, 'ru')).toBe('3 строки');
    expect(pluralize(5, ru, 'ru')).toBe('5 строк');
    expect(pluralize(2, { other: '{count} x' }, 'ar')).toBe('2 x');
  });
  it('binds forms', () => {
    expect(createPluralizer(en, 'en')(2)).toBe('2 rows selected');
  });
});
