import { describe, expect, it } from 'vitest';
import { describeDatePattern, parseLocaleDate } from './locale-date-parse.js';

describe('locale date parse', () => {
  it('follows the locale field order', () => {
    expect(parseLocaleDate('22/11/2031', 'en-GB')?.toISOString()).toBe(
      '2031-11-22T00:00:00.000Z',
    );
    expect(parseLocaleDate('11/22/2031', 'en-US')?.toISOString()).toBe(
      '2031-11-22T00:00:00.000Z',
    );
    expect(parseLocaleDate('2031.11.22', 'ja-JP')?.toISOString()).toBe(
      '2031-11-22T00:00:00.000Z',
    );
    expect(describeDatePattern('de-DE').order).toEqual([
      'day',
      'month',
      'year',
    ]);
  });
  it('rejects impossible dates and noise', () => {
    expect(parseLocaleDate('31/02/2030', 'en-GB')).toBeUndefined();
    expect(parseLocaleDate('hello', 'en-GB')).toBeUndefined();
    expect(parseLocaleDate('1/2', 'en-GB')).toBeUndefined();
  });
  it('expands two digit years', () => {
    expect(parseLocaleDate('1/2/26', 'en-US')?.getUTCFullYear()).toBe(2026);
    expect(parseLocaleDate('1/2/99', 'en-US')?.getUTCFullYear()).toBe(1999);
  });
});
