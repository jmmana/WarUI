import { describe, expect, it } from 'vitest';
import {
  dateFieldOrder,
  diffIsoDates,
  formatIsoDate,
  isIsoDate,
  parseTypedDate,
  shiftIsoDate,
  toIsoDate,
  weekdayOfIso,
} from './plain-date.js';
import { localeWeekInfo } from './week-info.js';

const TODAY = '2026-06-15';
const co = (text: string): string => parseTypedDate(text, 'es-CO', TODAY);
const us = (text: string): string => parseTypedDate(text, 'en-US', TODAY);

describe('locale order', () => {
  it('reads day first in es-CO and month first in en-US', () => {
    expect(dateFieldOrder('es-CO')).toEqual(['day', 'month', 'year']);
    expect(dateFieldOrder('en-US')).toEqual(['month', 'day', 'year']);
    expect(co('05/03/2024')).toBe('2024-03-05');
    expect(us('05/03/2024')).toBe('2024-05-03');
    expect(formatIsoDate('2024-03-05', 'es-CO')).toBe('05/03/2024');
    expect(formatIsoDate('2024-03-05', 'en-US')).toBe('03/05/2024');
  });

  it('accepts any separator, no separator, two-digit and missing years', () => {
    for (const text of ['5-3-24', '5.3.2024', '5 3 24', '05032024', '050324'])
      expect(co(text), text).toBe('2024-03-05');
    expect(co('0503')).toBe('2026-03-05');
    expect(us('3/5')).toBe('2026-03-05');
    expect(co('2024-03-05')).toBe('2024-03-05');
    expect(us('2024/3/5')).toBe('2024-03-05');
    expect(co('31/12/99')).toBe('1999-12-31');
  });

  it('reads month names', () => {
    expect(co('5 mar 2024')).toBe('2024-03-05');
    expect(co('5 de marzo de 2024')).toBe('2024-03-05');
    expect(us('March 5th, 2024')).toBe('2024-03-05');
    expect(us('sep 9')).toBe('2026-09-09');
  });

  it('refuses what is not one real date', () => {
    for (const text of ['', 'abc', '31/04/2024', '29/02/2023', '1/2/3/4', '5', '5/3/024'])
      expect(co(text), text).toBe('');
    expect(us('13/01/2024')).toBe('');
  });
});

describe('calendar limits', () => {
  it('knows leap years', () => {
    expect(co('29/02/2024')).toBe('2024-02-29');
    expect(isIsoDate('2000-02-29')).toBe(true);
    expect(isIsoDate('1900-02-29')).toBe(false);
    expect(shiftIsoDate('2024-02-29', 1, 'year')).toBe('2025-02-28');
    expect(diffIsoDates('2024-02-28', '2024-03-01')).toBe(2);
  });

  it('crosses and clamps month and year limits', () => {
    expect(shiftIsoDate('2024-01-31', 1, 'month')).toBe('2024-02-29');
    expect(shiftIsoDate('2024-12-31', 1, 'day')).toBe('2025-01-01');
    expect(shiftIsoDate('2025-01-01', -1, 'day')).toBe('2024-12-31');
    expect(shiftIsoDate('2024-03-31', -1, 'month')).toBe('2024-02-29');
    expect(shiftIsoDate('9999-12-31', 1, 'day')).toBe('');
    expect(toIsoDate(2024, 13, 1)).toBe('');
    expect(weekdayOfIso('2024-03-05')).toBe(2);
  });

  it('gives the first day of the week by region', () => {
    expect(localeWeekInfo('en-US')?.firstDay).toBe(0);
    expect(localeWeekInfo('es-ES')?.firstDay ?? 1).toBe(1);
  });
});
