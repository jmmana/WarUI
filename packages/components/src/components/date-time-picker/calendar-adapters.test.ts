import { afterEach, describe, expect, test } from 'vitest';
import {
  fiscal445Adapter,
  getCalendarAdapter,
  registerCalendarAdapter,
  unregisterCalendarAdapter,
  validateAdapter,
  type CalendarAdapter,
} from './calendar-adapters.js';
import {
  calendarMonthLength,
  calendarSupported,
  calendarTitle,
} from './calendar-engine.js';

afterEach(() => unregisterCalendarAdapter('fiscal-445'));

describe('custom calendar adapters', () => {
  test('the sample 4-4-5 adapter passes the conformance checklist', () => {
    expect(validateAdapter(fiscal445Adapter())).toEqual([]);
  });
  test('registering makes the calendar known to the engine', () => {
    expect(calendarSupported('fiscal-445')).toBe(false);
    registerCalendarAdapter(fiscal445Adapter());
    expect(getCalendarAdapter('fiscal-445')).toBeDefined();
    expect(calendarSupported('fiscal-445')).toBe(true);
    const start = Date.UTC(2024, 1, 4);
    expect(calendarMonthLength(start, 'fiscal-445')).toBe(28);
    expect(calendarMonthLength(start + 56 * 86_400_000, 'fiscal-445')).toBe(35);
    expect(calendarTitle(start, 'fiscal-445', 'en')).toBe('P1 FY2024');
  });
  test('rejects an adapter that breaks the day sequence', () => {
    const bad: CalendarAdapter = {
      id: 'bad',
      fields: (wall) => ({
        year: 1,
        month: 1,
        day: (Math.floor(wall / 86_400_000) % 5) + 1,
        key: 'same',
        era: '',
      }),
    };
    expect(validateAdapter(bad).length).toBeGreaterThan(0);
    expect(() => registerCalendarAdapter(bad)).toThrow(/invalid/);
    expect(validateAdapter({ id: '' } as unknown as CalendarAdapter)).toEqual([
      'id must be a non-empty string',
    ]);
  });
});
