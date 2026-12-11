import { describe, expect, it } from 'vitest';
import * as p from './picker.js';

const d = (m: number, day: number, y = 2026) => new Date(y, m - 1, day);

describe('date picker maths (CALE-A07)', () => {
  it('applies min, max and disabled predicate', () => {
    const limits = { min: d(3, 10), max: d(3, 20), isDisabled: (x: Date) => x.getDay() === 0 };
    expect(p.calendarPickerAllowed(d(3, 9), limits)).toBe(false);
    expect(p.calendarPickerAllowed(d(3, 21), limits)).toBe(false);
    expect(p.calendarPickerAllowed(d(3, 15), limits)).toBe(false);
    expect(p.calendarPickerAllowed(d(3, 16), limits)).toBe(true);
  });
  it('orders ranges, measures them and previews on hover', () => {
    const r = p.calendarPickerRange(d(3, 12), d(3, 10));
    expect(p.calendarPickerIso(r.start)).toBe('2026-03-10');
    expect(p.calendarRangeLength(r)).toBe(3);
    expect(p.calendarHoverPreview(null, d(3, 1))).toBeNull();
    expect(p.calendarHoverPreview(d(3, 5), d(3, 2))?.start).toEqual(d(3, 2));
  });
  it('validates length limits and disabled spans', () => {
    const r = p.calendarPickerRange(d(3, 10), d(3, 14));
    expect(p.calendarRangeError(r, { minDays: 7 })).toBe('too-short');
    expect(p.calendarRangeError(r, { maxDays: 3 })).toBe('too-long');
    const sunday = (x: Date) => x.getDay() === 0;
    expect(p.calendarRangeError(p.calendarPickerRange(d(3, 10), d(3, 15)), { isDisabled: sunday })).toBe('disabled-edge');
    expect(p.calendarRangeError(p.calendarPickerRange(d(3, 9), d(3, 17)), { isDisabled: sunday, noDisabledInside: true })).toBe('disabled-inside');
    expect(p.calendarRangeError(r, { minDays: 5, maxDays: 5 })).toBeNull();
  });
  it('toggles multiple dates with a cap', () => {
    let s = p.calendarToggleDate([], d(3, 5), 2);
    s = p.calendarToggleDate(s, d(3, 2), 2);
    expect(s.map(p.calendarPickerIso)).toEqual(['2026-03-02', '2026-03-05']);
    expect(p.calendarToggleDate(s, d(3, 9), 2)).toHaveLength(2);
    expect(p.calendarToggleDate(s, d(3, 2), 2)).toHaveLength(1);
  });
  it('selects weeks by first weekday', () => {
    const w = p.calendarPickerWeek(d(3, 11), 1);
    expect(p.calendarPickerIso(w.start)).toBe('2026-03-09');
    expect(p.calendarPickerIso(w.end)).toBe('2026-03-15');
  });
  it('computes presets and relative presets', () => {
    const ref = d(3, 11);
    expect(p.calendarRangeLength(p.calendarPreset('last7', ref))).toBe(7);
    expect(p.calendarPickerIso(p.calendarPreset('lastMonth', ref).end)).toBe('2026-02-28');
    expect(p.calendarPickerIso(p.calendarPreset('thisMonth', ref).end)).toBe('2026-03-31');
    expect(p.calendarPickerIso(p.calendarRelativePreset(ref, -7, 3).end)).toBe('2026-03-06');
  });
  it('formats and parses typed input strictly', () => {
    expect(p.calendarPickerFormat(d(3, 4), 'dd/MM/yyyy')).toBe('04/03/2026');
    expect(p.calendarPickerParse('04/03/2026', 'dd/MM/yyyy')).toEqual(d(3, 4));
    expect(p.calendarPickerParse('31/02/2026', 'dd/MM/yyyy')).toBeNull();
    expect(p.calendarPickerParse('x', 'dd/MM/yyyy')).toBeNull();
  });
  it('combines date and time', () => {
    expect(p.calendarCombineDateTime(d(3, 4), '09:30')).toEqual(new Date(2026, 2, 4, 9, 30));
    expect(p.calendarCombineDateTime(d(3, 4), '25:00')).toBeNull();
  });
  it('supports instant and apply/cancel commits', () => {
    const s0 = { committed: 'a', pending: null };
    expect(p.calendarCommit.change(s0, 'b', 'instant')).toEqual({ committed: 'b', pending: null });
    const held = p.calendarCommit.change(s0, 'b', 'apply');
    expect(held).toEqual({ committed: 'a', pending: 'b' });
    expect(p.calendarCommit.apply(held).committed).toBe('b');
    expect(p.calendarCommit.cancel(held)).toEqual({ committed: 'a', pending: null });
    expect(p.calendarClear('a', true)).toBeNull();
    expect(p.calendarClear('a', false)).toBe('a');
  });
  it('moves by keys and yields date-only values per zone', () => {
    expect(p.calendarPickerIso(p.calendarPickerKeyMove(d(3, 11), 'ArrowDown') as Date)).toBe('2026-03-18');
    expect(p.calendarPickerIso(p.calendarPickerKeyMove(d(3, 11), 'PageDown', true) as Date)).toBe('2027-03-11');
    expect(p.calendarPickerKeyMove(d(3, 11), 'x')).toBeNull();
    const instant = new Date(Date.UTC(2026, 2, 11, 2, 0));
    expect(p.calendarDateOnlyInZone(instant, 'UTC')).toBe('2026-03-11');
    expect(p.calendarDateOnlyInZone(instant, 'America/Los_Angeles')).toBe('2026-03-10');
  });
});
