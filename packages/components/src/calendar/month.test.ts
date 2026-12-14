import { describe, expect, it } from 'vitest';
import {
  columnDays,
  effectiveHidden,
  keyboardTarget,
  parseDateInput,
  resolveFirstDay,
  rowWeekNumber,
} from './month.js';

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);
const iso = (date: Date | null) =>
  date
    ? `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
    : null;

describe('month helpers', () => {
  it('orders columns from firstDay and drops hidden days', () => {
    expect(columnDays(1, [])).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(columnDays(0, [0, 6])).toEqual([1, 2, 3, 4, 5]);
  });

  it('clamps an explicit firstDay and falls back to the locale', () => {
    expect(resolveFirstDay(9, 'en-US')).toBe(6);
    expect(resolveFirstDay(-3, 'en-US')).toBe(0);
    expect(resolveFirstDay(null, 'en-US')).toBe(0);
  });

  it('never hides all seven weekdays', () => {
    expect(effectiveHidden([], false, [0, 6])).toEqual([0, 6]);
    expect(effectiveHidden([1, 2, 3, 4, 5], false, [0, 6])).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  it('computes ISO week numbers from the Thursday of a Monday-first row', () => {
    const s = {
      rule: 'iso' as const,
      custom: null,
      prefix: '',
      locale: 'en-US',
      firstDay: 1,
    };
    expect(rowWeekNumber(d(2021, 1, 4), s)).toBe('1');
    expect(rowWeekNumber(d(2020, 12, 28), s)).toBe('53');
    expect(rowWeekNumber(d(2024, 12, 30), s)).toBe('1');
    expect(rowWeekNumber(d(2025, 3, 31), { ...s, prefix: 'KW ' })).toBe(
      'KW 14',
    );
  });

  it('passes the row start to a custom week-number function', () => {
    let seen: Date | undefined;
    const s = {
      rule: 'custom' as const,
      custom: (start: Date) => {
        seen = start;
        return 'X';
      },
      prefix: '',
      locale: 'en-US',
      firstDay: 0,
    };
    expect(rowWeekNumber(d(2025, 3, 2), s)).toBe('X');
    expect(iso(seen ?? null)).toBe('2025-3-2');
  });

  it('parses dates, ISO strings and timestamps', () => {
    expect(iso(parseDateInput('2025-03-31'))).toBe('2025-3-31');
    expect(iso(parseDateInput(d(2025, 1, 31).getTime()))).toBe('2025-1-31');
    expect(parseDateInput('nonsense')).toBeNull();
  });

  const base = {
    rtl: false,
    firstDay: 0,
    hidden: [] as number[],
    yearJump: true,
  };
  it('moves with the arrow keys, flipping left and right in RTL', () => {
    const from = d(2025, 3, 15);
    expect(iso(keyboardTarget(from, { ...base, key: 'ArrowRight' }))).toBe(
      '2025-3-16',
    );
    expect(
      iso(keyboardTarget(from, { ...base, key: 'ArrowRight', rtl: true })),
    ).toBe('2025-3-14');
    expect(iso(keyboardTarget(from, { ...base, key: 'ArrowDown' }))).toBe(
      '2025-3-22',
    );
  });

  it('skips hidden weekdays and honours week edges', () => {
    const fri = d(2025, 3, 14);
    expect(
      iso(keyboardTarget(fri, { ...base, key: 'ArrowRight', hidden: [0, 6] })),
    ).toBe('2025-3-17');
    expect(
      iso(keyboardTarget(fri, { ...base, key: 'Home', hidden: [0, 6] })),
    ).toBe('2025-3-10');
    expect(
      iso(keyboardTarget(fri, { ...base, key: 'End', hidden: [0, 6] })),
    ).toBe('2025-3-14');
    expect(iso(keyboardTarget(fri, { ...base, key: 'Home', ctrl: true }))).toBe(
      '2025-3-1',
    );
    expect(iso(keyboardTarget(fri, { ...base, key: 'End', ctrl: true }))).toBe(
      '2025-3-31',
    );
  });

  it('pages by month and by year with Shift, clamping the day', () => {
    expect(
      iso(keyboardTarget(d(2025, 1, 31), { ...base, key: 'PageDown' })),
    ).toBe('2025-2-28');
    expect(
      iso(
        keyboardTarget(d(2025, 1, 31), { ...base, key: 'PageUp', shift: true }),
      ),
    ).toBe('2024-1-31');
    expect(keyboardTarget(d(2025, 1, 31), { ...base, key: 'x' })).toBeNull();
  });
});
