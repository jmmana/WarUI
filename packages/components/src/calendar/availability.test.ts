import { describe, expect, it } from 'vitest';
import { calendarLeadingDays, calendarResolveWeekStart, calendarWeekdayOrder, calendarWeekRange } from './availability.js';

describe('first day of the week (CALE-A14-F01)', () => {
  it('option overrides locale; unset uses the locale default', () => {
    expect(calendarResolveWeekStart('de-DE')).toEqual({ day: 1, source: 'locale' });
    expect(calendarResolveWeekStart('en-US')).toEqual({ day: 0, source: 'locale' });
    expect(calendarResolveWeekStart('en-US', 1)).toEqual({ day: 1, source: 'option' });
    expect(calendarResolveWeekStart('ar-EG').day).toBe(6);
  });
  it('rejects out of range values with a warning', () => {
    const r = calendarResolveWeekStart('de-DE', 9);
    expect(r.day).toBe(1);
    expect(r.warning).toContain('0-6');
  });
  it('orders columns and aligns ranges', () => {
    expect(calendarWeekdayOrder(1)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    const { start, end } = calendarWeekRange(new Date(2026, 2, 4), 1);
    expect(start.getDay()).toBe(1);
    expect(end.getTime() - start.getTime()).toBe(7 * 86_400_000);
    expect(calendarLeadingDays(2026, 2, 0)).toBe(0);
  });
});
