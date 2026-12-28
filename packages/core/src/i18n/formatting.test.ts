import { describe, expect, test } from 'vitest';
import {
  compareText,
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatList,
  formatNumber,
  formatPercent,
  formatTime,
  formatTimeDistance,
  formatUnit,
} from './index.js';

/** `Intl` separates with no-break spaces; the tests read plain ones. */
const plain = (text: string) => text.replace(/\s/g, ' ');

describe('I18N-A04 formatting', () => {
  test('F01 numbers follow the locale and the numbering system', () => {
    expect(formatNumber(1234.5, 'en')).toBe('1,234.5');
    expect(formatNumber(1234.5, 'de')).toBe('1.234,5');
    expect(formatNumber(12, 'en', { numberingSystem: 'arab' })).toBe('١٢');
    expect(formatNumber(NaN, 'en')).toBe('NaN');
    expect(formatNumber(-Infinity, 'en')).toBe('-∞');
    expect(formatNumber(12345678901234567890n, 'en')).toBe(
      '12,345,678,901,234,567,890',
    );
  });

  test('F02 currency symbol, position and decimals follow the locale', () => {
    expect(formatCurrency(5, 'EUR', 'en')).toBe('€5.00');
    expect(plain(formatCurrency(5, 'EUR', 'fr'))).toBe('5,00 €');
    expect(formatCurrency(5, 'JPY', 'en')).toBe('¥5');
    expect(formatCurrency(-5, 'USD', 'en')).toBe('-$5.00');
    expect(plain(formatCurrency(5, 'KWD', 'en'))).toBe('KWD 5.000');
  });

  test('F03 percent and compact forms keep the exact value', () => {
    expect(formatPercent(0.12, 'en')).toBe('12%');
    expect(plain(formatPercent(0.12, 'de'))).toBe('12 %');
    expect(formatCompactNumber(1234, 'en')).toEqual({
      text: '1.2K',
      exact: '1,234',
    });
    expect(formatCompactNumber(999_999, 'en').text).toBe('1M');
    expect(formatCompactNumber(1234.5678, 'en').exact).toBe('1,234.5678');
  });

  test('F04 dates follow the locale and the time zone given', () => {
    const date = Date.UTC(1969, 11, 3, 23, 30);
    const utc = { timeZone: 'UTC' };
    expect(formatDate(date, 'en-US', utc)).toBe('12/3/1969');
    expect(formatDate(date, 'en-GB', utc)).toBe('03/12/1969');
    expect(formatDate(date, 'en-GB', { timeZone: 'Asia/Tokyo' })).toBe(
      '04/12/1969',
    );
    expect(formatDate(new Date('nope'), 'en')).toBe('');
    expect(formatDate(NaN, 'en')).toBe('');
    // Untyped callers: no value still means now, and null the first instant.
    expect(formatDate(undefined as unknown as Date, 'en')).not.toBe('');
    expect(formatDate(null as unknown as Date, 'en', utc)).toBe('1/1/1970');
  });

  test('F05 hour cycle, seconds, midnight and noon', () => {
    const at = (hour: number) => Date.UTC(2026, 2, 8, hour);
    const zone = { timeStyle: 'short', timeZone: 'UTC' } as const;
    const h23 = { ...zone, hourCycle: 'h23' } as const;
    expect(plain(formatTime(at(0), 'en', zone))).toBe('12:00 AM');
    expect(plain(formatTime(at(12), 'en', zone))).toBe('12:00 PM');
    expect(formatTime(at(0), 'en', h23)).toBe('00:00');
    expect(formatTime(at(15), 'en', h23)).toBe('15:00');
    expect(
      plain(formatTime(at(15), 'en', { ...zone, timeStyle: 'medium' })),
    ).toBe('3:00:00 PM');
    // The hour after 01:59 does not exist in New York that night.
    const east = { timeStyle: 'short', timeZone: 'America/New_York' } as const;
    expect(plain(formatTime(at(7), 'en', east))).toBe('3:00 AM');
    expect(formatTime(NaN, 'en')).toBe('');
  });

  test('F06 chooses the unit of a distance in time', () => {
    const now = Date.UTC(2026, 0, 1);
    const say = (seconds: number) =>
      formatTimeDistance(now + seconds * 1000, 'en', { now });
    expect(say(0)).toBe('now');
    expect(say(-0.2)).toBe('now');
    expect(say(-30)).toBe('30 seconds ago');
    expect(say(-59.6)).toBe('1 minute ago');
    expect(say(-180)).toBe('3 minutes ago');
    expect(say(3 * 3600)).toBe('in 3 hours');
    expect(say(2 * 86_400)).toBe('in 2 days');
    expect(say(-14 * 86_400)).toBe('2 weeks ago');
    expect(say(-90 * 86_400)).toBe('3 months ago');
    expect(say(800 * 86_400)).toBe('in 2 years');
    expect(formatTimeDistance(NaN, 'en')).toBe('');
  });

  test('F07 lists and units use the words of the locale', () => {
    expect(formatList(['A', 'B', 'C'], 'en')).toBe('A, B, and C');
    expect(formatList(['A', 'B', 'C'], 'es')).toBe('A, B y C');
    expect(formatList(['A', 'B'], 'en', { type: 'disjunction' })).toBe(
      'A or B',
    );
    expect(formatList(['A'], 'en')).toBe('A');
    expect(formatList([], 'en')).toBe('');
    expect(plain(formatUnit(5, 'kilometer', 'en'))).toBe('5 km');
    expect(formatUnit(5, 'kilometer', 'es', { unitDisplay: 'long' })).toBe(
      '5 kilómetros',
    );
  });

  test('F08 sorts by the rules of the locale', () => {
    const sort = (locale: string) =>
      ['z', 'ä', 'a', ''].sort((a, b) => compareText(a, b, locale));
    expect(sort('de')).toEqual(['', 'a', 'ä', 'z']);
    expect(sort('sv')).toEqual(['', 'a', 'z', 'ä']);
    expect(compareText('a', 'A', 'en', { sensitivity: 'base' })).toBe(0);
    expect(compareText('a', 'á', 'en', { sensitivity: 'accent' })).not.toBe(0);
    expect(compareText('2', '10', 'en', { numeric: true })).toBeLessThan(0);
    expect(compareText('2', '10', 'en')).toBeGreaterThan(0);
  });
});
