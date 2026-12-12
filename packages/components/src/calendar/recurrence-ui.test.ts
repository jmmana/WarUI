import { describe, expect, it } from 'vitest';
import { calendarApplyScopedEdit, calendarEditScopes } from './recurrence-ui.js';
import { calendarSeriesOccurrences, type CalendarSeries } from './rrule.js';

const series: CalendarSeries = { id: 's', start: new Date(2026, 2, 2, 9), duration: 3_600_000, rrule: 'FREQ=DAILY;COUNT=5', title: 'Standup' };
const day = (n: number) => new Date(2026, 2, n, 9);
const titles = (list: CalendarSeries[]) =>
  list.flatMap((s) => calendarSeriesOccurrences(s, new Date(2026, 2, 1), new Date(2026, 2, 31)).map((o) => `${o.start.getDate()}:${o.title}`));

describe('edit scopes (CALE-A10-F11)', () => {
  it('lists only allowed scopes and none for a non-recurring event', () => {
    expect(calendarEditScopes(['this', 'all'], true)).toEqual(['this', 'all']);
    expect(calendarEditScopes(undefined, true)).toEqual(['this', 'following', 'all']);
    expect(calendarEditScopes(['this', 'all'], false)).toEqual([]);
  });
  it('cancelling or a disallowed scope changes nothing', () => {
    expect(calendarApplyScopedEdit(series, day(3), null, { title: 'X' })).toBeNull();
    expect(calendarApplyScopedEdit(series, day(3), 'all', { title: 'X' }, ['this'])).toBeNull();
  });
  it('this edits one occurrence', () => {
    const r = calendarApplyScopedEdit(series, day(3), 'this', { title: 'Solo' });
    expect(titles(r?.series ?? [])).toEqual(['2:Standup', '3:Solo', '4:Standup', '5:Standup', '6:Standup']);
    expect(r?.occurrenceKey).toContain('s@');
  });
  it('following splits the series', () => {
    const r = calendarApplyScopedEdit(series, day(4), 'following', { title: 'New' });
    expect(r?.series).toHaveLength(2);
    expect(titles(r?.series ?? [])).toEqual(['2:Standup', '3:Standup', '4:New', '5:New', '6:New']);
  });
  it('all edits every occurrence and shifts the start', () => {
    const r = calendarApplyScopedEdit(series, day(3), 'all', { title: 'All', start: new Date(2026, 2, 3, 10) });
    expect(titles(r?.series ?? [])).toEqual(['2:All', '3:All', '4:All', '5:All', '6:All']);
    expect(r?.series[0]?.start.getHours()).toBe(10);
  });
});

describe('scope prompt flow (CALE-A10-F11)', () => {
  it('the prompt lists allowed scopes, chooses and cancels on Escape', async () => {
    const { buildCalendarScopePrompt, calendarResolveEditScope } = await import('./recurrence-ui.js');
    const chosen: string[] = [];
    const el = buildCalendarScopePrompt(document, ['this', 'all'], { onChoose: (s) => chosen.push(s), onCancel: () => chosen.push('cancel') });
    expect(el.querySelectorAll('[data-scope]')).toHaveLength(2);
    (el.querySelector('[data-scope="all"]') as HTMLElement).click();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(chosen).toEqual(['all', 'cancel']);
    const base = { seriesId: 's', occurrenceKey: 'k', patch: {}, scopes: ['this', 'all'] as const, cancel: false };
    expect(calendarResolveEditScope({ ...base })).toBe('prompt');
    expect(calendarResolveEditScope({ ...base, scope: 'all' })).toBe('all');
    expect(calendarResolveEditScope({ ...base, scope: 'following' }, ['this', 'all'])).toBe('cancel');
    expect(calendarResolveEditScope({ ...base, cancel: true })).toBe('cancel');
    expect(calendarResolveEditScope({ ...base }, ['this'])).toBe('this');
  });
});

describe('drag and resize scopes (CALE-A10-F14)', () => {
  const mk = (rrule: string): CalendarSeries => ({ id: 'd', start: new Date(2026, 2, 2, 9), duration: 3_600_000, rrule });
  it('shifts BYDAY weekdays and plain rules', async () => {
    const { calendarDropScopes } = await import('./recurrence-ui.js');
    const r = calendarDropScopes(mk('FREQ=WEEKLY;BYDAY=MO,WE'), 1);
    expect(r.scopes).toContain('all');
    expect(r.shiftedRrule).toContain('BYDAY=TU,TH');
    expect(calendarDropScopes(mk('FREQ=DAILY'), 3).scopes).toEqual(['this', 'following', 'all']);
  });
  it('disables all with a reason when the rule cannot move', async () => {
    const { calendarDropScopes } = await import('./recurrence-ui.js');
    const nth = calendarDropScopes(mk('FREQ=MONTHLY;BYDAY=2TU'), 1);
    expect(nth.scopes).toEqual(['this', 'following']);
    expect(nth.reason).toBeTruthy();
    expect(calendarDropScopes(mk('FREQ=MONTHLY;BYMONTHDAY=28'), 2).scopes).not.toContain('all');
    expect(calendarDropScopes(mk('FREQ=DAILY'), 1, { recurring: false }).scopes).toEqual([]);
  });
});

describe('recurrence editor model (CALE-A10-F17)', () => {
  const start = new Date(2026, 0, 30, 9);
  it('every 3 months on the last Friday, 8 times, with a preview', async () => {
    const m = await import('./recurrence-ui.js');
    const form = { ...m.calendarDefaultRecurrenceForm(start), freq: 'MONTHLY' as const, interval: 3, monthlyMode: 'nth' as const, nth: -1, nthDay: 5, endMode: 'count' as const, count: 8 };
    expect(m.calendarValidateRecurrenceForm(form)).toEqual([]);
    const text = m.calendarFormToRrule(form, start);
    expect(text).toContain('FREQ=MONTHLY');
    expect(text).toContain('INTERVAL=3');
    expect(text).toContain('BYDAY=-1FR');
    expect(text).toContain('COUNT=8');
    const preview = m.calendarRecurrencePreview(text, start, 8);
    expect(preview).toHaveLength(8);
    expect(preview.every((d) => d.getDay() === 5)).toBe(true);
    expect(preview[1]?.getMonth()).toBe(3);
  });
  it('round-trips supported rules and falls back to raw mode otherwise', async () => {
    const m = await import('./recurrence-ui.js');
    const text = 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;COUNT=6';
    const loaded = m.calendarRruleToForm(text, start);
    expect(loaded.raw).toBe(false);
    const again = m.calendarRruleToForm(m.calendarFormToRrule(loaded.form as never, start), start);
    expect(again.form).toEqual(loaded.form);
    const raw = m.calendarRruleToForm('FREQ=YEARLY;BYWEEKNO=20;BYDAY=MO', start);
    expect(raw.raw).toBe(true);
    expect(raw.notice).toBeTruthy();
    expect(m.calendarRruleToForm('NOT A RULE', start).raw).toBe(true);
  });
  it('reports field errors for impossible states', async () => {
    const m = await import('./recurrence-ui.js');
    const f = { ...m.calendarDefaultRecurrenceForm(start), weekdays: [], count: 0, endMode: 'count' as const, interval: 0 };
    expect(m.calendarValidateRecurrenceForm(f).map((e) => e.field).sort()).toEqual(['count', 'interval', 'weekdays']);
  });
});

describe('floating and all-day recurrence (CALE-A10-F23)', () => {
  it('expands all-day series by date and matches EXDATE as dates', async () => {
    const m = await import('./recurrence-ui.js');
    const days = m.calendarAllDayOccurrences('FREQ=DAILY;COUNT=5', '2026-03-01', '2026-03-01', '2026-03-31', ['2026-03-03']);
    expect(days).toEqual(['2026-03-01', '2026-03-02', '2026-03-04', '2026-03-05']);
  });
  it('floating occurrences keep the wall time and export without TZID or Z', async () => {
    const m = await import('./recurrence-ui.js');
    const series: CalendarSeries = { id: 'f', start: new Date(2026, 2, 2, 12), duration: 3_600_000, rrule: 'FREQ=DAILY;COUNT=3', title: 'Lunch' };
    const occ = m.calendarFloatingOccurrences(series, new Date(2026, 2, 1), new Date(2026, 2, 31));
    expect(occ.map((o) => o.start.getHours())).toEqual([12, 12, 12]);
    expect(occ.every((o) => o.isFloating)).toBe(true);
    const ics = m.calendarFloatingToIcs(series);
    expect(ics).toContain('DTSTART:20260302T120000');
    expect(ics).not.toMatch(/TZID|\d{6}Z/);
    expect(m.calendarFloatingToIcs(series, true)).toContain('DTSTART;VALUE=DATE:20260302');
  });
});

describe('UNTIL and WKST (CALE-A10-F24)', () => {
  it('strict mode rejects a local UNTIL with a TZID, lenient converts and warns', async () => {
    const m = await import('./recurrence-ui.js');
    const rule = 'FREQ=DAILY;UNTIL=20260310T230000';
    expect(m.calendarNormalizeUntil(rule, { timeZone: 'America/New_York', mode: 'strict' }).error).toBe('E_UNTIL_FORM');
    const lenient = m.calendarNormalizeUntil(rule, { timeZone: 'America/New_York', mode: 'lenient' });
    expect(lenient.error).toBeUndefined();
    expect(lenient.warning).toBeTruthy();
    expect(lenient.rrule).toMatch(/UNTIL=20260311T0[3-4]0000Z/);
    expect(m.calendarNormalizeUntil('FREQ=DAILY;UNTIL=20260310T230000Z', { timeZone: 'America/New_York', mode: 'strict' }).error).toBeUndefined();
    expect(m.calendarNormalizeUntil('FREQ=DAILY;UNTIL=20260310T230000Z', { timeZone: null, mode: 'strict' }).error).toBe('E_UNTIL_FORM');
  });
  it('WKST changes biweekly instances as RFC 5545 defines', async () => {
    const { calendarParseRRule, calendarExpandRRule } = await import('./rrule.js');
    const run = (wkst: string) => {
      const rule = calendarParseRRule(`FREQ=WEEKLY;INTERVAL=2;COUNT=4;BYDAY=TU,SU;WKST=${wkst}`).rule;
      return calendarExpandRRule(rule as never, new Date(1997, 7, 5, 9), { from: new Date(1997, 7, 1), to: new Date(1997, 11, 31), limit: 10 }).map((d) => d.getDate());
    };
    expect(run('MO')).toEqual([5, 10, 19, 24]);
    expect(run('SU')).toEqual([5, 17, 19, 31]);
  });
});

describe('server-side expansion (CALE-A10-F27)', () => {
  it('shows loading while fetching, drops stale responses and never expands rules', async () => {
    const m = await import('./recurrence-ui.js');
    const states: boolean[] = [];
    let release: (rows: never[]) => void = () => undefined;
    const row = (id: string) => ({ id, seriesId: 's', start: new Date(2026, 2, 2), end: new Date(2026, 2, 2, 1), title: id, rrule: 'FREQ=DAILY' });
    let calls = 0;
    const x = new m.CalendarServerExpansion(
      (range) => {
        calls += 1;
        expect(range.from).toBeInstanceOf(Date);
        return calls === 1 ? new Promise((resolve) => (release = resolve as never)) : Promise.resolve([row('fresh')]);
      },
      () => states.push(x.loading),
    );
    const first = x.load(new Date(2026, 2, 1), new Date(2026, 3, 1));
    expect(x.loading).toBe(true);
    await x.load(new Date(2026, 3, 1), new Date(2026, 4, 1));
    expect(x.occurrences.map((o) => o.id)).toEqual(['fresh']);
    release([row('stale')] as never);
    await first;
    expect(x.occurrences.map((o) => o.id)).toEqual(['fresh']);
    expect(x.loading).toBe(false);
    expect(states[0]).toBe(true);
  });
  it('edit intents carry scope, occurrence key and diff', async () => {
    const m = await import('./recurrence-ui.js');
    const intent = m.calendarServerEditIntent({ seriesId: 's', start: new Date(Date.UTC(2026, 2, 2, 9)) }, 'following', { title: 'New' });
    expect(intent).toEqual({ type: 'recurringEdit', scope: 'following', seriesId: 's', occurrenceKey: 's@2026-03-02T09:00:00.000Z', diff: { title: 'New' } });
  });
});
