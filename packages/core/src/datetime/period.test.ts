import { describe, expect, it } from 'vitest';
import {
  addUnits,
  analyzeFormat,
  defaultPattern,
  fiscalYearOf,
  formatTokens,
  monthGrid,
  parseTokens,
  periodBounds,
  quarterOf,
  representative,
  resolveViews,
  viewLadder,
  weekNumber,
  weekStartOf,
  weekSystem,
} from './index.js';

const d = (y: number, m: number, day = 1, h = 0, mi = 0): number =>
  Date.UTC(y, m - 1, day, h, mi);

describe('period bounds', () => {
  it('month, year, decade, week and quarter', () => {
    expect(periodBounds('month', d(2024, 2, 10))).toEqual({
      start: d(2024, 2),
      end: d(2024, 3) - 1,
    });
    expect(periodBounds('year', d(2024, 6, 1)).end).toBe(d(2025, 1) - 1);
    expect(periodBounds('decade', d(2027, 6, 1))).toEqual({
      start: d(2020, 1),
      end: d(2030, 1) - 1,
    });
    expect(
      periodBounds('week', d(2024, 3, 13), { weekStartsOn: 1 }).start,
    ).toBe(d(2024, 3, 11));
    expect(
      periodBounds('week', d(2024, 3, 13), { weekStartsOn: 0 }).start,
    ).toBe(d(2024, 3, 10));
    expect(periodBounds('quarter', d(2024, 5, 20))).toEqual({
      start: d(2024, 4),
      end: d(2024, 7) - 1,
    });
  });

  it('shifts quarters with the fiscal year start and labels fiscal years', () => {
    expect(
      periodBounds('quarter', d(2024, 5, 20), { fiscalYearStartMonth: 4 }),
    ).toEqual({ start: d(2024, 4), end: d(2024, 7) - 1 });
    expect(quarterOf(d(2024, 2, 1), 4)).toEqual({
      index: 3,
      start: d(2024, 1),
    });
    expect(quarterOf(d(2024, 11, 1), 10).start).toBe(d(2024, 10));
    expect(fiscalYearOf(d(2024, 2, 1), 4, 'start')).toBe(2023);
    expect(fiscalYearOf(d(2024, 2, 1), 4, 'end')).toBe(2024);
    expect(fiscalYearOf(d(2024, 2, 1), 1, 'end')).toBe(2024);
    expect(
      periodBounds('quarter', d(2024, 5, 20), { fiscalYearStartMonth: 1 }),
    ).toEqual(periodBounds('quarter', d(2024, 5, 20)));
  });

  it('representative values follow the period semantics', () => {
    expect(representative('month', d(2024, 2, 10), 'start')).toBe(d(2024, 2));
    expect(representative('month', d(2024, 2, 10), 'end')).toBe(d(2024, 3) - 1);
    expect(representative('date', d(2024, 2, 10, 13, 5))).toBe(d(2024, 2, 10));
    expect(representative('time', d(2024, 2, 10, 13, 5), 'end')).toBe(
      d(2024, 2, 10, 13, 5),
    );
  });
});

describe('month grid and week numbers', () => {
  it('builds weeks with leading and trailing days and fixed height', () => {
    const grid = monthGrid(2024, 2, { weekStartsOn: 1 });
    expect(grid).toHaveLength(5);
    expect(grid[0]?.[0]).toMatchObject({ day: 29, month: 1, outside: true });
    expect(grid[0]?.[3]).toMatchObject({ day: 1, month: 2, outside: false });
    expect(monthGrid(2024, 2, { fixedWeeks: true })).toHaveLength(6);
    expect(monthGrid(2024, 2, { weekStartsOn: 0 })[0]?.[0]?.day).toBe(28);
  });

  it('numbers weeks under ISO, US and custom systems', () => {
    expect(weekNumber(d(2021, 1, 3), weekSystem('iso'))).toEqual({
      week: 53,
      weekYear: 2020,
    });
    expect(weekNumber(d(2024, 12, 30), weekSystem('iso'))).toEqual({
      week: 1,
      weekYear: 2025,
    });
    expect(weekNumber(d(2024, 1, 1), weekSystem('us'))).toEqual({
      week: 1,
      weekYear: 2024,
    });
    expect(weekNumber(d(2021, 1, 3), weekSystem('us'))).toEqual({
      week: 2,
      weekYear: 2021,
    });
    expect(
      weekNumber(
        d(2021, 1, 3),
        weekSystem('custom', { weekStartsOn: 6, minimalDaysInFirstWeek: 7 }),
      ).week,
    ).toBe(1);
  });

  it('adds units clamping the day of month', () => {
    expect(addUnits(d(2024, 1, 31), 1, 'month')).toBe(d(2024, 2, 29));
    expect(addUnits(d(2024, 2, 29), 1, 'year')).toBe(d(2025, 2, 28));
    expect(addUnits(d(2024, 3, 1), -1, 'day')).toBe(d(2024, 2, 29));
  });
});

describe('views', () => {
  it('has a ladder per mode and validates start/min/max', () => {
    expect(viewLadder('month')).toEqual(['month', 'year', 'decade']);
    expect(viewLadder('time')).toEqual([]);
    expect(resolveViews('month').minView).toBe('month');
    const bad = resolveViews('date', { startView: 'decade', maxView: 'year' });
    expect(bad.startView).toBe('day');
    expect(bad.warnings.length).toBeGreaterThan(0);
    expect(resolveViews('year', { minView: 'day' }).warnings[0]).toContain(
      'not available',
    );
  });
});

describe('formatting', () => {
  it('formats and parses token patterns', () => {
    const wall = d(2024, 3, 5, 14, 7);
    expect(formatTokens(wall, 'yyyy-MM-dd HH:mm')).toBe('2024-03-05 14:07');
    expect(formatTokens(wall, 'h:mm a', { locale: 'en-US' })).toBe('2:07 PM');
    expect(formatTokens(wall, "'Q'{q} yyyy")).toBe('Q1 2024');
    expect(formatTokens(wall, 'MMMM d, yyyy', { locale: 'en-US' })).toBe(
      'March 5, 2024',
    );
    expect(formatTokens(d(2021, 1, 3), "YYYY-'W'ww")).toBe('2020-W53');
    expect(parseTokens('2024-03-05 14:07', 'yyyy-MM-dd HH:mm')).toEqual({
      year: 2024,
      month: 3,
      day: 5,
      hour: 14,
      minute: 7,
    });
    expect(parseTokens('2:07 PM', 'h:mm a', { locale: 'en-US' })).toMatchObject(
      { hour: 14, minute: 7 },
    );
    expect(
      parseTokens('March 5, 2024', 'MMMM d, yyyy', { locale: 'en-US' }),
    ).toMatchObject({ month: 3, day: 5 });
    expect(parseTokens('nope', 'yyyy-MM-dd')).toBeUndefined();
    expect(parseTokens('03/05/24', 'MM/dd/yy')).toMatchObject({ year: 2024 });
  });

  it('derives locale default patterns per mode', () => {
    expect(defaultPattern('date', { locale: 'en-US' })).toBe('M/d/yy');
    expect(defaultPattern('date', { locale: 'en-GB' })).toBe('dd/MM/yyyy');
    expect(defaultPattern('time', { locale: 'en-US' })).toBe('h:mm a');
    expect(defaultPattern('time', { locale: 'en-US', hourCycle: 'h23' })).toBe(
      'HH:mm',
    );
    expect(
      defaultPattern('time', {
        locale: 'en-US',
        hourCycle: 'h23',
        showSeconds: true,
      }),
    ).toBe('HH:mm:ss');
    expect(
      defaultPattern('datetime', { locale: 'en-GB', hourCycle: 'h23' }),
    ).toBe('dd/MM/yyyy HH:mm');
    expect(defaultPattern('quarter')).toBe('Q{q} yyyy');
    expect(defaultPattern('year')).toBe('yyyy');
    expect(defaultPattern('month', { locale: 'en-US' })).toBe('MM/yyyy');
  });

  it('flags tokens finer or coarser than the mode', () => {
    expect(analyzeFormat('yyyy-MM-dd HH:mm', 'date').finer).toEqual([
      'HH',
      'mm',
    ]);
    expect(analyzeFormat('yyyy', 'date').coarser).toEqual(['month', 'day']);
    expect(analyzeFormat('yyyy-MM', 'month')).toEqual({
      finer: [],
      coarser: [],
    });
    expect(analyzeFormat('dd yyyy', 'month').finer).toEqual(['dd']);
  });
});

describe('weekStartOf and parsed periods', () => {
  it('finds the first day of a numbered week', () => {
    const iso = weekSystem('iso');
    expect(new Date(weekStartOf(2025, 1, iso)).toISOString()).toBe(
      '2024-12-30T00:00:00.000Z',
    );
    expect(new Date(weekStartOf(2024, 20, iso)).toISOString()).toBe(
      '2024-05-13T00:00:00.000Z',
    );
  });

  it('parses quarter and week tokens', () => {
    expect(parseTokens('2024-Q3', "yyyy-'Q'{q}")).toMatchObject({
      year: 2024,
      quarter: 3,
    });
    expect(parseTokens('2024-W20', "YYYY-'W'ww")).toMatchObject({
      weekYear: 2024,
      week: 20,
    });
  });
});
