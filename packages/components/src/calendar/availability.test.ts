import type { CalendarWorkingCalendar } from './availability.js';
import { describe, expect, it } from 'vitest';
import { calendarSerializeInstant, calendarParseInstant, calendarRoundTrips, calendarIsWorkingTime, calendarAddWorkingDuration, calendarNextAvailableSlots, type CalendarWindowsProvider, calendarWeekLabels, type CalendarWeekNumberProvider, calendarFiscalWeek, calendarIsoWeek, calendarWeekNumber, calendarWeekNumberFor, calendarExpandAvailability, calendarCalendarWindows, calendarApplySpecialDays, calendarHolidayLabel, calendarHolidayWindows, calendarHolidaysOn, calendarBlackoutsAt, calendarIsBlackout, calendarIsDateDisabled, calendarValidateSelection, calendarGotoDate, calendarNavEnabled, calendarConstrainToWorking, calendarSnapIntoWorking, calendarResourceWindows, calendarIsWorkingDay, calendarVisibleWeekdays, calendarIsShadedDay, calendarNonWorkingSegments, calendarBusinessWindows, calendarRepeatedHourLabel, calendarResolveDstAmbiguity, calendarDstTransition, calendarResolveDstGap, calendarAxisOrder, calendarSwapZones, calendarZonePickerOptions, calendarFloatingInstant, calendarFloatingView, calendarWallToInstants, calendarEventZoneAria, calendarEventZoneView, calendarInstantToWall, calendarSetDisplayZone, calendarZoneAxisLabel, calendarZoneOffsetMinutes, calendarLeadingDays, calendarResolveWeekStart, calendarWeekdayOrder, calendarWeekRange } from './availability.js';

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

describe('display time zone (CALE-A14-F02)', () => {
  const utc = new Date('2024-06-03T12:00:00Z');
  it('converts stored instants without mutating them', () => {
    expect(calendarInstantToWall(utc, 'Europe/London')).toBe('2024-06-03T13:00');
    expect(calendarInstantToWall(utc, 'Asia/Kolkata')).toBe('2024-06-03T17:30');
    expect(utc.toISOString()).toBe('2024-06-03T12:00:00.000Z');
  });
  it('labels the axis, including half-hour and 45-minute zones', () => {
    expect(calendarZoneAxisLabel('Europe/London', utc)).toBe('Times shown in Europe/London, UTC+1');
    expect(calendarZoneAxisLabel('Asia/Kolkata', utc)).toContain('UTC+5:30');
    expect(calendarZoneOffsetMinutes(utc, 'Asia/Kathmandu')).toBe(345);
  });
  it('keeps the previous zone for an invalid id', () => {
    expect(calendarSetDisplayZone('UTC', 'Nope/Zone')).toMatchObject({ zone: 'UTC', changed: false });
    expect(calendarSetDisplayZone('UTC', 'Asia/Tokyo')).toEqual({ zone: 'Asia/Tokyo', changed: true });
  });
});

describe('event zone vs display zone (CALE-A14-F03)', () => {
  it('shows Tokyo 10:00 as 03:00 in Paris during CEST and reports real duration', () => {
    const start = new Date('2024-06-03T01:00:00Z');
    const end = new Date('2024-06-03T12:00:00Z');
    const v = calendarEventZoneView({ start, end, startTimeZone: 'Asia/Tokyo', endTimeZone: 'America/Los_Angeles' }, 'Europe/Paris');
    expect(v.startWall).toBe('2024-06-03T03:00');
    expect(v.durationMinutes).toBe(660);
    expect(v.originalLabel).toBe('10:00 Asia/Tokyo');
    expect(calendarEventZoneAria(v)).toBe('03:00, originally 10:00 Asia/Tokyo');
  });
  it('omits the label when zones match and flags unknown zones', () => {
    const e = { start: new Date('2024-06-03T01:00:00Z'), end: new Date('2024-06-03T02:00:00Z') };
    expect(calendarEventZoneView(e, 'Europe/Paris').originalLabel).toBeNull();
    const bad = calendarEventZoneView({ ...e, startTimeZone: 'Bad/Zone' }, 'Europe/Paris');
    expect(bad.invalidZone).toBe(true);
    expect(bad.startWall).toBe('2024-06-03T03:00');
  });
});

describe('floating times (CALE-A14-F04)', () => {
  it('keeps the same wall time while the instant changes with the viewer zone', () => {
    const v = calendarFloatingView('2024-06-03T09:00');
    expect(v.wall).toBe('2024-06-03T09:00');
    const ny = calendarFloatingInstant(v.wall, 'America/New_York');
    const tk = calendarFloatingInstant(v.wall, 'Asia/Tokyo');
    expect(ny?.toISOString()).toBe('2024-06-03T13:00:00.000Z');
    expect(tk?.toISOString()).toBe('2024-06-03T00:00:00.000Z');
  });
  it('finds no instant in a gap and two in a repeated hour', () => {
    expect(calendarWallToInstants('2024-03-10T02:30', 'America/New_York')).toHaveLength(0);
    expect(calendarWallToInstants('2024-11-03T01:30', 'America/New_York')).toHaveLength(2);
  });
});

describe('time zone picker (CALE-A14-F05)', () => {
  const at = new Date('2024-06-03T12:00:00Z');
  const zones = ['Asia/Tokyo', 'Europe/London', 'America/New_York', 'Bad/Zone'];
  it('lists valid zones sorted by offset with labels', () => {
    const o = calendarZonePickerOptions(zones, at);
    expect(o.map((x) => x.id)).toEqual(['America/New_York', 'Europe/London', 'Asia/Tokyo']);
    expect(o[0]?.label).toBe('America/New York (UTC-04:00)');
  });
  it('filters by text and predicate', () => {
    expect(calendarZonePickerOptions(zones, at, 'new york').map((x) => x.id)).toEqual(['America/New_York']);
    expect(calendarZonePickerOptions(zones, at, '', (z) => z.startsWith('Asia')).map((x) => x.id)).toEqual(['Asia/Tokyo']);
  });
});

describe('secondary zone column (CALE-A14-F06)', () => {
  it('swaps primary and secondary zones', () => {
    expect(calendarSwapZones('UTC', ['Asia/Tokyo', 'Europe/Paris'], 0)).toEqual({ primary: 'Asia/Tokyo', secondary: ['UTC', 'Europe/Paris'] });
    expect(calendarSwapZones('UTC', ['Asia/Tokyo'], 5).primary).toBe('UTC');
  });
  it('orders axis columns by position', () => {
    expect(calendarAxisOrder('UTC', ['A'], 'start')).toEqual(['UTC', 'A']);
    expect(calendarAxisOrder('UTC', ['A'], 'end')).toEqual(['A', 'UTC']);
  });
});

describe('DST spring-forward gap (CALE-A14-F07)', () => {
  it('shifts forward, backward or rejects a nonexistent time', () => {
    const f = calendarResolveDstGap('2024-03-10T02:30', 'America/New_York', 'forward');
    expect(f).toMatchObject({ adjusted: true, wall: '2024-03-10T03:00' });
    expect(calendarResolveDstGap('2024-03-10T02:30', 'America/New_York', 'backward').wall).toBe('2024-03-10T01:59');
    expect(calendarResolveDstGap('2024-03-10T02:30', 'America/New_York', 'reject').error).toContain('gap');
    expect(calendarResolveDstGap('2024-03-10T04:30', 'America/New_York').adjusted).toBe(false);
  });
  it('marks the transition day', () => {
    expect(calendarDstTransition('2024-03-10', 'America/New_York')).toMatchObject({ kind: 'gap', deltaMinutes: 60 });
    expect(calendarDstTransition('2024-06-10', 'America/New_York')).toBeNull();
  });
});

describe('DST fall-back ambiguity (CALE-A14-F08)', () => {
  it('applies the policy to a repeated time', () => {
    const first = calendarResolveDstAmbiguity('2024-11-03T01:30', 'America/New_York', 'first');
    const second = calendarResolveDstAmbiguity('2024-11-03T01:30', 'America/New_York', 'second');
    expect(second.instant!.getTime() - first.instant!.getTime()).toBe(3_600_000);
    expect(calendarResolveDstAmbiguity('2024-11-03T01:30', 'America/New_York', 'prompt').needsChoice).toBe(true);
    expect(calendarResolveDstAmbiguity('2024-11-03T01:30', 'America/New_York', 'reject').error).toContain('ambiguous');
    expect(calendarResolveDstAmbiguity('2024-11-03T05:30', 'America/New_York').needsChoice).toBe(false);
  });
  it('labels each pass through the repeated hour', () => {
    const c = calendarWallToInstants('2024-11-03T01:30', 'America/New_York');
    expect(calendarRepeatedHourLabel(c[0]!, 'America/New_York')).toBe('01:30 (1st)');
    expect(calendarRepeatedHourLabel(c[1]!, 'America/New_York')).toBe('01:30 (2nd)');
    expect(calendarRepeatedHourLabel(new Date('2024-06-03T12:00:00Z'), 'UTC')).toBe('12:00');
  });
});

describe('global business hours (CALE-A14-F09)', () => {
  const hours = [{ daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '17:00' }];
  it('returns the window on working days and none on weekends', () => {
    expect(calendarBusinessWindows(hours, '2024-06-03', 'UTC', 'UTC')).toEqual([[540, 1020]]);
    expect(calendarBusinessWindows(hours, '2024-06-02', 'UTC', 'UTC')).toEqual([]);
  });
  it('converts from the business zone to the display zone', () => {
    expect(calendarBusinessWindows(hours, '2024-06-03', 'America/New_York', 'Europe/London')).toEqual([[840, 1320]]);
    expect(calendarBusinessWindows(hours, '2024-06-03', 'Asia/Tokyo', 'UTC')).toEqual([[0, 480]]);
  });
});

describe('non-working shading (CALE-A14-F10)', () => {
  it('shades the complement of working windows', () => {
    expect(calendarNonWorkingSegments([[540, 1020]])).toEqual([[0, 540], [1020, 1440]]);
    expect(calendarNonWorkingSegments([[0, 1440]])).toEqual([]);
    expect(calendarNonWorkingSegments([])).toEqual([[0, 1440]]);
  });
  it('shades weekend and closed days', () => {
    expect(calendarIsShadedDay('2024-06-01', [[540, 1020]], true)).toBe(true);
    expect(calendarIsShadedDay('2024-06-01', [[540, 1020]], false)).toBe(false);
    expect(calendarIsShadedDay('2024-06-03', [], false)).toBe(true);
  });
});

describe('working days (CALE-A14-F11)', () => {
  it('hides non-working days and honours the first day', () => {
    expect(calendarVisibleWeekdays([1, 2, 3, 4, 5], true, 1)).toEqual([1, 2, 3, 4, 5]);
    expect(calendarVisibleWeekdays([0, 1, 2, 3, 4], true, 0)).toEqual([0, 1, 2, 3, 4]);
    expect(calendarVisibleWeekdays([1, 2], false, 6)).toEqual([6, 0, 1, 2, 3, 4, 5]);
  });
  it('classifies dates', () => {
    expect(calendarIsWorkingDay('2024-06-03', [1, 2, 3, 4, 5])).toBe(true);
    expect(calendarIsWorkingDay('2024-06-02', [1, 2, 3, 4, 5])).toBe(false);
  });
});

describe('per-resource working hours (CALE-A14-F12)', () => {
  const g: [number, number][] = [[540, 1020]];
  it('inherits, replaces, intersects and unions', () => {
    expect(calendarResourceWindows(g, undefined)).toEqual([[540, 1020]]);
    expect(calendarResourceWindows(g, [[600, 720]])).toEqual([[600, 720]]);
    expect(calendarResourceWindows(g, [[480, 600], [900, 1100]], 'intersect')).toEqual([[540, 600], [900, 1020]]);
    expect(calendarResourceWindows(g, [[1000, 1100]], 'union')).toEqual([[540, 1100]]);
  });
});

describe('constrain to working time (CALE-A14-F13)', () => {
  const w: [number, number][] = [[540, 720], [780, 1020]];
  it('allows only intervals inside one window', () => {
    expect(calendarConstrainToWorking(w, 600, 660)).toEqual({ allowed: true });
    expect(calendarConstrainToWorking(w, 700, 800).allowed).toBe(false);
    expect(calendarConstrainToWorking(w, 0, 60, false).allowed).toBe(true);
  });
  it('snaps into the nearest fitting window', () => {
    expect(calendarSnapIntoWorking(w, 400, 60)).toBe(540);
    expect(calendarSnapIntoWorking(w, 740, 60)).toBe(780);
    expect(calendarSnapIntoWorking(w, 600, 600)).toBeNull();
  });
});

describe('min and max date range (CALE-A14-F14)', () => {
  it('clamps navigation and reports why', () => {
    expect(calendarGotoDate('2024-01-01', '2024-03-01', '2024-09-30')).toEqual({ date: '2024-03-01', blocked: true, reason: 'before-min' });
    expect(calendarGotoDate('2025-01-01', '2024-03-01', '2024-09-30')).toMatchObject({ date: '2024-09-30', reason: 'after-max' });
    expect(calendarGotoDate('2024-05-01', '2024-03-01', '2024-09-30').blocked).toBe(false);
  });
  it('disables buttons at the edges', () => {
    expect(calendarNavEnabled('2024-03-01', '2024-03-31', '2024-03-01', '2024-09-30')).toEqual({ prev: false, next: true });
    expect(calendarNavEnabled('2024-09-01', '2024-09-30', undefined, '2024-09-30').next).toBe(false);
  });
});

describe('disabled dates (CALE-A14-F15)', () => {
  const rules = ['2024-06-05', { from: '2024-06-10', to: '2024-06-12' }, { weekday: 0 }, (iso: string) => iso.endsWith('-25')];
  it('matches dates, ranges, weekdays and predicates', () => {
    expect(calendarIsDateDisabled('2024-06-05', rules)).toBe(true);
    expect(calendarIsDateDisabled('2024-06-11', rules)).toBe(true);
    expect(calendarIsDateDisabled('2024-06-09', rules)).toBe(true);
    expect(calendarIsDateDisabled('2024-06-25', rules)).toBe(true);
    expect(calendarIsDateDisabled('2024-06-06', rules)).toBe(false);
  });
  it('rejects selections that cross a disabled date', () => {
    expect(calendarValidateSelection('2024-06-03', '2024-06-04', rules)).toEqual({ ok: true });
    expect(calendarValidateSelection('2024-06-04', '2024-06-06', rules)).toEqual({ ok: false, firstDisabled: '2024-06-05' });
  });
});

describe('blackout periods (CALE-A14-F16)', () => {
  const b = [{ start: '2024-06-03T09:00', end: '2024-06-03T12:00', reason: 'Maintenance' }, { start: '2024-06-04T00:00', end: '2024-06-05T00:00', reason: 'Offsite', resourceIds: ['r1'] }];
  it('finds blackouts at an instant, scoped by resource', () => {
    expect(calendarBlackoutsAt(b, '2024-06-03T10:00')).toHaveLength(1);
    expect(calendarBlackoutsAt(b, '2024-06-04T10:00', 'r2')).toHaveLength(0);
    expect(calendarBlackoutsAt(b, '2024-06-04T10:00', 'r1')[0]?.reason).toBe('Offsite');
  });
  it('reports overlaps with reasons', () => {
    expect(calendarIsBlackout(b, '2024-06-03T11:00', '2024-06-03T13:00')).toEqual({ blocked: true, reasons: ['Maintenance'] });
    expect(calendarIsBlackout(b, '2024-06-03T12:00', '2024-06-03T13:00').blocked).toBe(false);
  });
});

describe('holiday calendar (CALE-A14-F17)', () => {
  const h = [{ date: '2024-12-25', name: 'Christmas', type: 'public' }, { date: '2024-12-24', name: 'Eve', type: 'observance' }];
  it('labels holidays and removes working windows for non-working types', () => {
    expect(calendarHolidayLabel(h, '2024-12-25')).toBe('Christmas');
    expect(calendarHolidayWindows([[540, 1020]], h, '2024-12-25')).toEqual([]);
    expect(calendarHolidayWindows([[540, 1020]], h, '2024-12-24')).toEqual([[540, 1020]]);
    expect(calendarHolidayWindows([[540, 1020]], h, '2024-12-25', false)).toEqual([[540, 1020]]);
    expect(calendarHolidaysOn(h, '2024-12-26')).toEqual([]);
  });
});

describe('special-day overrides (CALE-A14-F18)', () => {
  const s = [{ date: '2024-12-24', hours: [[540, 780]] as [number, number][] }, { date: '2024-12-31', working: false, resourceIds: ['r1'] }, { date: '2024-06-01', working: true, hours: [[600, 900]] as [number, number][] }];
  it('replaces, closes or opens a day', () => {
    expect(calendarApplySpecialDays([[540, 1020]], s, '2024-12-24')).toEqual([[540, 780]]);
    expect(calendarApplySpecialDays([[540, 1020]], s, '2024-12-31', 'r1')).toEqual([]);
    expect(calendarApplySpecialDays([[540, 1020]], s, '2024-12-31', 'r2')).toEqual([[540, 1020]]);
    expect(calendarApplySpecialDays([], s, '2024-06-01')).toEqual([[600, 900]]);
  });
});

describe('named working calendars (CALE-A14-F19)', () => {
  const cals: CalendarWorkingCalendar[] = [{ id: 'base', weekly: { 1: [[540, 1020]] as [number, number][], 5: [[540, 1020]] as [number, number][] } }, { id: 'part', parentId: 'base', weekly: { 5: [] } }, { id: 'a', parentId: 'b' }, { id: 'b', parentId: 'a' }];
  it('inherits from the parent and overrides per weekday', () => {
    expect(calendarCalendarWindows(cals, 'part', 1)).toMatchObject({ windows: [[540, 1020]], chain: ['part', 'base'] });
    expect(calendarCalendarWindows(cals, 'part', 5).windows).toEqual([]);
    expect(calendarCalendarWindows(cals, 'part', 2).windows).toEqual([]);
  });
  it('detects cycles', () => {
    expect(calendarCalendarWindows(cals, 'a', 1).cycle).toBe(true);
  });
});

describe('recurring availability exceptions (CALE-A14-F20)', () => {
  it('expands a weekly rule and removes exceptions', () => {
    const rule = { date: '2024-06-07', recurrence: 'FREQ=WEEKLY;BYDAY=FR', exceptions: ['2024-06-14'] };
    expect(calendarExpandAvailability(rule, '2024-06-01', '2024-06-30')).toEqual(['2024-06-07', '2024-06-21', '2024-06-28']);
  });
  it('handles one-off rules', () => {
    expect(calendarExpandAvailability({ date: '2024-06-07' }, '2024-06-01', '2024-06-30')).toEqual(['2024-06-07']);
    expect(calendarExpandAvailability({ date: '2024-06-07', exceptions: ['2024-06-07'] }, '2024-06-01', '2024-06-30')).toEqual([]);
  });
});

describe('ISO and locale week numbers (CALE-A14-F21, F22)', () => {
  it('matches ISO 8601 at year boundaries', () => {
    expect(calendarIsoWeek('2021-01-03')).toEqual({ week: 53, year: 2020 });
    expect(calendarIsoWeek('2024-12-30')).toEqual({ week: 1, year: 2025 });
    expect(calendarIsoWeek('2024-06-03')).toEqual({ week: 23, year: 2024 });
    expect(calendarIsoWeek('2026-01-01')).toEqual({ week: 1, year: 2026 });
    expect(calendarWeekNumber('2024-06-03', 1, 4)).toEqual({ week: 23, year: 2024 });
  });
  it('uses the US scheme and locale defaults', () => {
    expect(calendarWeekNumberFor('2024-01-01', 'us')).toEqual({ week: 1, year: 2024 });
    expect(calendarWeekNumberFor('2024-12-30', 'us')).toEqual({ week: 1, year: 2025 });
    expect(calendarWeekNumberFor('2024-12-30', 'locale', 'de-DE')).toEqual({ week: 1, year: 2025 });
    expect(calendarWeekNumberFor('2024-01-03', 'locale', 'en-US', 1, 1)).toEqual({ week: 1, year: 2024 });
  });
});

describe('fiscal weeks (CALE-A14-F23)', () => {
  const o = { yearStart: '10-01', yearStartRule: 1 as const, pattern: '4-4-5' as const };
  it('counts weeks from a weekday-aligned year start', () => {
    const r = calendarFiscalWeek('2024-10-07', o);
    expect(r).toMatchObject({ fiscalYear: 2025, fiscalWeek: 1, period: 1 });
    expect(r.label).toBe('FY2025 P1 W1');
  });
  it('maps weeks to 4-4-5 periods', () => {
    expect(calendarFiscalWeek('2024-11-04', o)).toMatchObject({ fiscalWeek: 5, period: 2, weekInPeriod: 1 });
    expect(calendarFiscalWeek('2024-12-23', o)).toMatchObject({ fiscalWeek: 12, period: 3, weekInPeriod: 4 });
    expect(calendarFiscalWeek('2025-01-06', o)).toMatchObject({ fiscalWeek: 14, period: 4 });
  });
  it('belongs to the previous fiscal year before the start', () => {
    expect(calendarFiscalWeek('2024-09-30', o).fiscalYear).toBe(2024);
    expect(calendarFiscalWeek('2025-01-01', { yearStart: '01-01' }).fiscalYear).toBe(2025);
  });
});

describe('custom week number provider (CALE-A14-F24)', () => {
  it('uses provider values and falls back on null or error', async () => {
    const provider: CalendarWeekNumberProvider = (w) => {
      if (w === '2024-06-10') return null;
      if (w === '2024-06-17') throw new Error('x');
      return `S${w.slice(8)}`;
    };
    const out = await calendarWeekLabels(['2024-06-03', '2024-06-10', '2024-06-17'], provider, (w) => `W${w.slice(8)}`);
    expect(out).toEqual(['S03', 'W10', 'W17']);
  });
  it('supports async providers', async () => {
    expect(await calendarWeekLabels(['2024-06-03'], () => Promise.resolve(7), () => '-')).toEqual(['7']);
  });
});

describe('availability query API (CALE-A14-F25)', () => {
  const provider: CalendarWindowsProvider = (iso) => (['2024-06-03', '2024-06-04'].includes(iso) ? [[540, 720], [780, 1020]] : []);
  it('answers isWorkingTime', () => {
    expect(calendarIsWorkingTime(provider, '2024-06-03T10:00')).toBe(true);
    expect(calendarIsWorkingTime(provider, '2024-06-03T12:30')).toBe(false);
    expect(calendarIsWorkingTime(provider, '2024-06-05T10:00')).toBe(false);
  });
  it('adds working duration across breaks and days', () => {
    expect(calendarAddWorkingDuration(provider, '2024-06-03T11:00', 120)).toBe('2024-06-03T14:00');
    expect(calendarAddWorkingDuration(provider, '2024-06-03T16:00', 120)).toBe('2024-06-04T10:00');
    expect(calendarAddWorkingDuration(() => [], '2024-06-03T09:00', 60)).toBeNull();
  });
  it('lists next slots while skipping busy time', () => {
    const slots = calendarNextAvailableSlots(provider, '2024-06-03T09:00', 60, 3, [{ start: '2024-06-03T09:00', end: '2024-06-03T10:00' }]);
    expect(slots.map((s) => s.start)).toEqual(['2024-06-03T10:00', '2024-06-03T10:30', '2024-06-03T11:00']);
  });
});

describe('time zone-safe round trip (CALE-A14-F26)', () => {
  const at = new Date('2024-06-03T12:00:00Z');
  it('serializes in each format', () => {
    expect(calendarSerializeInstant(at, 'Asia/Kolkata', 'utc')).toBe('2024-06-03T12:00:00.000Z');
    expect(calendarSerializeInstant(at, 'Asia/Kolkata', 'offset')).toBe('2024-06-03T17:30+05:30');
    expect(calendarSerializeInstant(at, 'Asia/Kolkata', 'wall')).toBe('2024-06-03T17:30');
    expect(calendarSerializeInstant(at, 'Asia/Kolkata', 'utc', true)).toBe('2024-06-03');
  });
  it('round trips UTC and offset formats, and wall outside the ambiguous hour', () => {
    expect(calendarRoundTrips(at, 'America/New_York', 'utc')).toBe(true);
    expect(calendarRoundTrips(at, 'America/New_York', 'offset')).toBe(true);
    expect(calendarRoundTrips(at, 'America/New_York', 'wall')).toBe(true);
  });
  it('rejects garbage and reads all-day dates in the zone', () => {
    expect(calendarParseInstant('nope', 'UTC')).toBeNull();
    expect(calendarParseInstant('2024-06-03', 'Asia/Tokyo')?.toISOString()).toBe('2024-06-02T15:00:00.000Z');
  });
});
