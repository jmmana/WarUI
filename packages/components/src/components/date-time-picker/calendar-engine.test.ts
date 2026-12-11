import { describe, expect, test } from 'vitest';
import {
  calendarFields,
  calendarMonthGrid,
  calendarMonthLength,
  calendarTitle,
  calendarYearLabel,
  parseCalendarDate,
  shiftCalendarMonth,
} from './calendar-engine.js';

const utc = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);

describe('calendar engine', () => {
  test('buddhist year is 543 ahead, month and day match', () => {
    const f = calendarFields(utc(2025, 3, 15), 'buddhist');
    expect([f.year, f.month, f.day]).toEqual([2568, 3, 15]);
  });

  test('persian new year 1404/01/01 is 2025-03-21', () => {
    const f = calendarFields(utc(2025, 3, 21), 'persian');
    expect([f.year, f.month, f.day]).toEqual([1404, 1, 1]);
    expect(parseCalendarDate('1404/01/01', 'persian')).toEqual({
      wall: utc(2025, 3, 21),
    });
    expect(parseCalendarDate('1404/07/31', 'persian')).toEqual({
      reason: 'impossible-date',
    });
    expect(parseCalendarDate('x', 'persian')).toEqual({ reason: 'unparseable' });
  });

  test('islamic months have 29 or 30 days', () => {
    const n = calendarMonthLength(utc(2025, 3, 15), 'islamic-umalqura');
    expect([29, 30]).toContain(n);
  });

  test('hebrew leap year has 13 distinct months', () => {
    let wall = utc(2024, 10, 3);
    const keys = new Set<string>();
    for (let i = 0; i < 13; i++) {
      keys.add(calendarFields(wall, 'hebrew').key);
      wall = shiftCalendarMonth(wall, 1, 'hebrew');
    }
    expect(keys.size).toBe(13);
  });

  test('japanese era year labels', () => {
    expect(calendarYearLabel(utc(2025, 3, 15), 'japanese', 'en')).toMatch(
      /7/,
    );
    expect(calendarTitle(utc(2025, 3, 15), 'buddhist', 'en')).toContain('2568');
  });

  test('grid covers whole weeks and marks outside days', () => {
    const grid = calendarMonthGrid(utc(2025, 3, 21), 'persian', 6, false);
    expect(grid.every((w) => w.length === 7)).toBe(true);
    const inside = grid.flat().filter((c) => !c.outside);
    expect(inside.length).toBe(31);
    expect(inside[0]!.day).toBe(1);
  });
});
