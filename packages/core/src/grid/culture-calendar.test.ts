import { describe, expect, it } from 'vitest';
import { getCultureCalendar, isDateSelectable } from './culture-calendar.js';

describe('getCultureCalendar', () => {
  it('returns localized names with sunday-based days', () => {
    const c = getCultureCalendar('es-MX');
    expect(c.monthNames[0]?.toLowerCase()).toBe('enero');
    expect(c.weekdayNames[0]?.toLowerCase()).toBe('domingo');
    expect(c.monthNames).toHaveLength(12);
  });
  it('applies explicit overrides', () => {
    const c = getCultureCalendar('en-US', {
      firstDayOfWeek: 1,
      weekendDays: [5, 6],
    });
    expect(c.firstDayOfWeek).toBe(1);
    expect(c.weekendDays).toEqual([5, 6]);
  });
  it('uses locale week data when available', () => {
    expect(getCultureCalendar('en-US').firstDayOfWeek).toBeGreaterThanOrEqual(
      0,
    );
    expect(getCultureCalendar('de-DE').numberingSystem).toBe('latn');
  });
});

describe('isDateSelectable', () => {
  const d = (s: string) => new Date(`${s}T00:00:00Z`);
  it('honours min, max and disabled dates', () => {
    const rules = {
      minDate: d('2026-01-10'),
      maxDate: d('2026-01-20'),
      disabledDates: [d('2026-01-15')],
    };
    expect(isDateSelectable(d('2026-01-12'), rules)).toBe(true);
    expect(isDateSelectable(d('2026-01-05'), rules)).toBe(false);
    expect(isDateSelectable(d('2026-01-25'), rules)).toBe(false);
    expect(isDateSelectable(d('2026-01-15'), rules)).toBe(false);
  });
});
