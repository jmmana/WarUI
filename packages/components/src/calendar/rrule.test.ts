import { describe, expect, it } from 'vitest';
import * as r from './rrule.js';

const d = (y: number, m: number, day: number, h = 9, mi = 0) => new Date(y, m - 1, day, h, mi);
const iso = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const expand = (rule: string, start: Date, to: Date, extra: Partial<r.CalendarExpandOptions> = {}) => {
  const p = r.calendarParseRRule(rule);
  expect(p.errors).toEqual([]);
  return r.calendarExpandRRule(p.rule as r.CalendarRRule, start, { from: start, to, ...extra }).map(iso);
};

describe('RRULE parsing and validation (CALE-A10-F01, F02, F19)', () => {
  it('parses and round-trips', () => {
    const p = r.calendarParseRRule('RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH;COUNT=6');
    expect(p.rule?.freq).toBe('WEEKLY');
    expect(r.calendarFormatRRule(p.rule as r.CalendarRRule)).toBe('FREQ=WEEKLY;INTERVAL=2;COUNT=6;BYDAY=TU,TH');
  });
  it('reports errors with positions', () => {
    const p = r.calendarParseRRule('FREQ=WEEKLY;INTERVAL=0;COUNT=2;UNTIL=20260101');
    expect(p.rule).toBeNull();
    expect(p.errors.map((e) => e.message)).toEqual(['INTERVAL must be 1 or more', 'COUNT and UNTIL cannot both be set']);
    expect(p.errors[0]).toMatchObject({ index: 12, length: 10 });
    expect(r.calendarParseRRule('INTERVAL=2').errors[0]?.message).toBe('FREQ is required');
    expect(r.calendarParseRRule('FREQ=DAILY;FOO=1').errors[0]?.message).toBe('unknown part FOO');
  });
});

describe('expansion (CALE-A10-F01..F08, F28)', () => {
  it('handles COUNT, UNTIL and INTERVAL', () => {
    expect(expand('FREQ=DAILY;COUNT=3', d(2026, 3, 1), d(2026, 4, 1))).toEqual(['2026-03-01', '2026-03-02', '2026-03-03']);
    expect(expand('FREQ=DAILY;INTERVAL=2;UNTIL=20260307', d(2026, 3, 1), d(2026, 4, 1))).toEqual(['2026-03-01', '2026-03-03', '2026-03-05', '2026-03-07']);
  });
  it('handles weekly BYDAY with interval', () => {
    expect(expand('FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH', d(2026, 3, 3), d(2026, 3, 31))).toEqual(['2026-03-03', '2026-03-05', '2026-03-17', '2026-03-19']);
  });
  it('handles monthly day, ordinal weekday and last weekday', () => {
    expect(expand('FREQ=MONTHLY;COUNT=3', d(2026, 1, 15), d(2027, 1, 1))).toEqual(['2026-01-15', '2026-02-15', '2026-03-15']);
    expect(expand('FREQ=MONTHLY;BYDAY=2TU;COUNT=3', d(2026, 3, 10), d(2027, 1, 1))).toEqual(['2026-03-10', '2026-04-14', '2026-05-12']);
    expect(expand('FREQ=MONTHLY;BYDAY=-1FR;COUNT=2', d(2026, 3, 27), d(2027, 1, 1))).toEqual(['2026-03-27', '2026-04-24']);
  });
  it('handles BYSETPOS for the last weekday of the month', () => {
    expect(expand('FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1;COUNT=2', d(2026, 1, 30), d(2027, 1, 1))).toEqual(['2026-01-30', '2026-02-27']);
  });
  it('handles yearly BYMONTH, BYYEARDAY and BYWEEKNO', () => {
    expect(expand('FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=11;COUNT=2', d(2026, 3, 11), d(2030, 1, 1))).toEqual(['2026-03-11', '2027-03-11']);
    expect(expand('FREQ=YEARLY;BYYEARDAY=100;COUNT=2', d(2026, 4, 10), d(2030, 1, 1))).toEqual(['2026-04-10', '2027-04-10']);
    expect(expand('FREQ=YEARLY;BYWEEKNO=20;BYDAY=MO;COUNT=2', d(2026, 5, 11), d(2030, 1, 1))).toEqual(['2026-05-11', '2027-05-17']);
  });
  it('applies the skip policy for missing days', () => {
    expect(expand('FREQ=MONTHLY;COUNT=3', d(2026, 1, 31), d(2027, 1, 1))).toEqual(['2026-01-31', '2026-03-31', '2026-05-31']);
    expect(expand('FREQ=MONTHLY;X-SKIP=BACKWARD;COUNT=3', d(2026, 1, 31), d(2027, 1, 1))).toEqual(['2026-01-31', '2026-02-28', '2026-03-31']);
    expect(expand('FREQ=MONTHLY;X-SKIP=FORWARD;COUNT=3', d(2026, 1, 31), d(2027, 1, 1))).toEqual(['2026-01-31', '2026-03-01', '2026-03-31']);
    expect(expand('FREQ=YEARLY;X-SKIP=BACKWARD;COUNT=3', d(2024, 2, 29), d(2030, 1, 1))).toEqual(['2024-02-29', '2025-02-28', '2026-02-28']);
  });
  it('applies EXDATE and RDATE', () => {
    expect(expand('FREQ=DAILY;COUNT=3', d(2026, 3, 1), d(2026, 4, 1), { exdates: [d(2026, 3, 2)], rdates: [d(2026, 3, 10)] })).toEqual(['2026-03-01', '2026-03-03', '2026-03-10']);
  });
  it('supports sub-daily rules with a guard', () => {
    const rule = r.calendarParseRRule('FREQ=HOURLY;INTERVAL=1').rule as r.CalendarRRule;
    const g = r.calendarGuardedExpand(rule, d(2026, 3, 1, 0), d(2026, 3, 1, 0), d(2026, 3, 20, 0), 100);
    expect(g.occurrences).toHaveLength(100);
    expect(g.truncated).toBe(true);
    expect(r.calendarExpansionWindow({ start: d(2026, 3, 1), end: d(2026, 3, 8) }, 2).from).toEqual(d(2026, 2, 27));
  });
});

describe('series editing (CALE-A10-F09..F15, F26)', () => {
  const series: r.CalendarSeries = { id: 's1', start: d(2026, 3, 2), duration: 3_600_000, rrule: 'FREQ=DAILY;COUNT=5', title: 'Standup' };
  const titles = (s: r.CalendarSeries) => r.calendarSeriesOccurrences(s, d(2026, 3, 1, 0), d(2026, 4, 1, 0)).map((o) => `${iso(o.start)}:${o.title}:${o.cancelled}`);
  it('applies overrides and cancellations and keeps keys stable', () => {
    const o1 = r.calendarSeriesOccurrences({ ...series, overrides: { [d(2026, 3, 3).getTime()]: { title: 'Moved', start: d(2026, 3, 3, 14) } } }, d(2026, 3, 1, 0), d(2026, 4, 1, 0));
    expect(o1[1]).toMatchObject({ title: 'Moved', isOverride: true });
    expect(o1[1]?.key).toBe(r.calendarOccurrenceKey('s1', d(2026, 3, 3)));
    expect(r.calendarParseOccurrenceKey(o1[1]?.key ?? '')?.seriesId).toBe('s1');
    expect(r.calendarParseOccurrenceKey('bad')).toBeNull();
    expect(titles(r.calendarCancelOccurrence(series, d(2026, 3, 4)))[2]).toBe('2026-03-04:Standup:true');
  });
  it('splits this-and-following with counts carried over', () => {
    const { original, following } = r.calendarSplitSeries(series, d(2026, 3, 4), { title: 'New' });
    expect(titles(original)).toHaveLength(2);
    expect(following.id).toBe(`s1+${d(2026, 3, 4).getTime()}`);
    expect(titles(following)).toEqual(['2026-03-04:New:false', '2026-03-05:New:false', '2026-03-06:New:false']);
  });
  it('deletes by scope and edits all with override policy', () => {
    expect(titles(r.calendarDeleteScope(series, d(2026, 3, 3), 'this') as r.CalendarSeries)).toHaveLength(4);
    expect(titles(r.calendarDeleteScope(series, d(2026, 3, 3), 'following') as r.CalendarSeries)).toHaveLength(1);
    expect(r.calendarDeleteScope(series, d(2026, 3, 3), 'all')).toBeNull();
    const withOverride = { ...series, overrides: { [d(2026, 3, 3).getTime()]: { title: 'Special' } } };
    expect(titles(r.calendarEditAll(withOverride, { title: 'All' }, 'keep'))[1]).toBe('2026-03-03:Special:false');
    expect(titles(r.calendarEditAll(withOverride, { title: 'All' }, 'reset'))[1]).toBe('2026-03-03:All:false');
  });
});

describe('summary, presets, zones and iCalendar (CALE-A10-F16, F18, F21, F22, F25)', () => {
  it('summarises in English and Spanish', () => {
    const rule = r.calendarParseRRule('FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH;COUNT=10').rule as r.CalendarRRule;
    expect(r.calendarSummarizeRRule(rule, 'en')).toBe('Every 2 weeks on Tuesday and Thursday, 10 times');
    expect(r.calendarSummarizeRRule(rule, 'es')).toContain('Cada 2 semanas');
  });
  it('derives presets from the start date', () => {
    const presets = r.calendarRecurrencePresets(d(2026, 3, 11), 'en');
    expect(presets.find((p) => p.id === 'weekly')?.rrule).toBe('FREQ=WEEKLY;BYDAY=WE');
    expect(presets.find((p) => p.id === 'nth')?.rrule).toBe('FREQ=MONTHLY;BYDAY=2WE');
  });
  it('converts wall time between zones and shifts DST gaps forward', () => {
    expect(r.calendarConvertWall(d(2026, 6, 1, 9), 'America/New_York', 'UTC')).toEqual(d(2026, 6, 1, 13));
    expect(r.calendarConvertWall(d(2026, 3, 8, 2, 30), 'America/New_York', 'UTC').getHours()).toBe(7);
  });
  it('round-trips iCalendar with overrides', () => {
    const series: r.CalendarSeries = { id: 'u1', start: d(2026, 3, 2), duration: 3_600_000, rrule: 'FREQ=DAILY;COUNT=3', title: 'Standup', exdates: [d(2026, 3, 3)], overrides: { [d(2026, 3, 4).getTime()]: { title: 'Late', start: d(2026, 3, 4, 15) } } };
    const back = r.calendarSeriesFromIcs(r.calendarSeriesToIcs(series));
    expect(back).toHaveLength(1);
    expect(back[0]?.rrule).toBe('FREQ=DAILY;COUNT=3');
    expect(back[0]?.exdates).toEqual([d(2026, 3, 3)]);
    expect(back[0]?.overrides?.[d(2026, 3, 4).getTime()]?.title).toBe('Late');
  });
});
