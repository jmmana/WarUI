import { describe, expect, it } from 'vitest';
import {
  addMonths,
  formatIsoDate,
  isoWeekNumber,
  monthGridStart,
  startOfMonth,
  toDate,
  weekNumberForRow,
  weeksInMonth,
} from './month-math.js';

const DAY_MS = 86_400_000;

/** Independent reference: week of the Thursday of the Monday-based week. */
function referenceIsoWeek(date: Date): number {
  const thursday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + 3 - ((date.getDay() + 6) % 7),
  );
  const jan4 = new Date(thursday.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((thursday.getTime() - jan4.getTime()) / DAY_MS - 3 + ((jan4.getDay() + 6) % 7)) /
        7,
    )
  );
}

describe('CALE-A02-F07 month arithmetic', () => {
  it('moves a calendar month from a 31-day month', () => {
    const january = startOfMonth(new Date(2025, 0, 31));
    expect(formatIsoDate(addMonths(january, 1))).toBe('2025-02-01');
    expect(formatIsoDate(addMonths(startOfMonth(new Date(2025, 2, 31)), 1))).toBe(
      '2025-04-01',
    );
  });

  it('crosses year boundaries in both directions', () => {
    expect(formatIsoDate(addMonths(new Date(2024, 11, 1), 1))).toBe('2025-01-01');
    expect(formatIsoDate(addMonths(new Date(2025, 0, 1), -1))).toBe('2024-12-01');
    expect(formatIsoDate(addMonths(new Date(2025, 0, 1), 25))).toBe('2027-02-01');
    expect(formatIsoDate(addMonths(new Date(2025, 0, 1), -13))).toBe('2023-12-01');
  });

  it('accepts a Date, an ISO string and a timestamp', () => {
    expect(formatIsoDate(toDate(new Date(2024, 11, 25)))).toBe('2024-12-25');
    expect(formatIsoDate(toDate('2023-07-04'))).toBe('2023-07-04');
    expect(formatIsoDate(toDate('2025-03'))).toBe('2025-03-01');
    expect(formatIsoDate(toDate(new Date(2022, 4, 9).getTime()))).toBe('2022-05-09');
    expect(formatIsoDate(toDate('2022-05-09T10:30:00'))).toBe('2022-05-09');
  });

  it('rejects invalid dates', () => {
    expect(() => toDate('nope')).toThrow(RangeError);
    expect(() => toDate('2025-02-30')).toThrow(RangeError);
    expect(() => toDate(Number.NaN)).toThrow(RangeError);
    expect(() => toDate(null as unknown as string)).toThrow(TypeError);
  });

  it('computes grid start and row count', () => {
    const march = new Date(2025, 2, 1);
    expect(formatIsoDate(monthGridStart(march, 1))).toBe('2025-02-24');
    expect(formatIsoDate(monthGridStart(march, 0))).toBe('2025-02-23');
    expect(weeksInMonth(march, 1)).toBe(6);
    expect(weeksInMonth(new Date(2026, 1, 1), 1)).toBe(4);
  });
});

describe('CALE-A02-F08 week numbers', () => {
  it.each([
    ['2000-01-01', 52],
    ['2000-01-03', 1],
    ['2004-12-31', 53],
    ['2005-01-01', 53],
    ['2008-12-29', 1],
    ['2010-01-03', 53],
    ['2016-01-03', 53],
    ['2016-01-04', 1],
    ['2020-12-31', 53],
    ['2021-01-03', 53],
    ['2021-01-04', 1],
    ['2025-12-29', 1],
    ['2026-12-31', 53],
    ['2040-12-31', 1],
  ])('ISO week of %s is %i', (iso, week) => {
    expect(isoWeekNumber(toDate(iso))).toBe(week);
  });

  it('matches the ISO-8601 reference for every day from 2000 through 2040', () => {
    for (
      let date = new Date(2000, 0, 1);
      date.getFullYear() <= 2040;
      date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
    ) {
      expect(isoWeekNumber(date), formatIsoDate(date)).toBe(referenceIsoWeek(date));
    }
  });

  it('finds the 53-week years between 2000 and 2040', () => {
    const years: number[] = [];
    for (let year = 2000; year <= 2040; year++) {
      if (isoWeekNumber(new Date(year, 11, 28)) === 53) years.push(year);
    }
    expect(years).toEqual([2004, 2009, 2015, 2020, 2026, 2032, 2037]);
  });

  it('uses the Thursday of the row for the ISO rule', () => {
    const iso = { rule: 'iso', firstDay: 0, locale: 'en-US' } as const;
    expect(weekNumberForRow(new Date(2021, 0, 3), iso)).toBe(1);
    expect(weekNumberForRow(new Date(2020, 11, 27), iso)).toBe(53);
  });

  it('differs between the iso and locale rules around the new year', () => {
    const base = { firstDay: 0, locale: 'en-US' } as const;
    expect(weekNumberForRow(new Date(2021, 0, 3), { ...base, rule: 'iso' })).toBe(1);
    expect(weekNumberForRow(new Date(2021, 0, 3), { ...base, rule: 'locale' })).toBe(2);
    expect(weekNumberForRow(new Date(2020, 11, 27), { ...base, rule: 'iso' })).toBe(53);
    expect(weekNumberForRow(new Date(2020, 11, 27), { ...base, rule: 'locale' })).toBe(1);
  });

  it('passes the row start to the custom calculation and returns its value as given', () => {
    const seen: string[] = [];
    const result = weekNumberForRow(new Date(2025, 1, 24), {
      rule: 'custom',
      firstDay: 1,
      calculation: (start) => {
        seen.push(formatIsoDate(start));
        return 'KW-7';
      },
    });
    expect(result).toBe('KW-7');
    expect(seen).toEqual(['2025-02-24']);
  });

  it('falls back to ISO when the custom rule has no calculation', () => {
    expect(weekNumberForRow(new Date(2025, 1, 24), { rule: 'custom', firstDay: 1 })).toBe(
      9,
    );
  });
});