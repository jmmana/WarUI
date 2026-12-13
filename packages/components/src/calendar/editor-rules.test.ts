import { describe, expect, it } from 'vitest';
import { CALENDAR_REMINDER_PRESETS, CalendarAsyncValidator, buildCalendarQuickAdd, calendarAddReminder, calendarControlledChange, calendarDrawerSide, calendarEditorLayout, calendarResourceOptions, calendarToggleResource, calendarAnchorPosition, calendarRecurrenceEditorState, calendarRecurringDelete, calendarRecurringUpdate, openCalendarQuickAdd } from './editor-rules.js';
import { calendarDefaultRecurrenceForm } from './recurrence-ui.js';
import { calendarSeriesOccurrences, type CalendarSeries } from './rrule.js';

const start = new Date(2026, 2, 2, 9);
const end = new Date(2026, 2, 2, 10);

describe('quick add (CALE-A13-F03)', () => {
  it('focuses the title, Enter creates, More options keeps title and times', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const log: string[] = [];
    openCalendarQuickAdd(host, { start, end, onSubmit: (v) => log.push(`submit:${v.title}`), onExpand: (v) => log.push(`expand:${v.title}:${v.start.getHours()}`), onCancel: () => log.push('cancel') });
    await Promise.resolve();
    const input = host.querySelector('input') as HTMLInputElement;
    expect(document.activeElement).toBe(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(log).toEqual([]);
    input.value = ' Lunch ';
    (host.querySelector('.war-calendar__quick-add-more') as HTMLElement).click();
    expect(log).toEqual(['expand:Lunch:9']);
    expect(host.querySelector('.war-calendar__quick-add')).toBeNull();
  });
  it('Enter submits and closes; outside press and Escape cancel without creating', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const log: string[] = [];
    const opts = { start, end, onSubmit: (v: { title: string }) => log.push(`submit:${v.title}`), onExpand: () => undefined, onCancel: () => log.push('cancel') };
    openCalendarQuickAdd(host, opts);
    const input = host.querySelector('input') as HTMLInputElement;
    input.value = 'Call';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(log).toEqual(['submit:Call']);
    openCalendarQuickAdd(host, opts);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(log).toEqual(['submit:Call', 'cancel']);
    openCalendarQuickAdd(host, opts);
    host.querySelector('input')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(log.at(-1)).toBe('cancel');
    expect(buildCalendarQuickAdd(document, { ...opts, placeholder: 'Title here' }).querySelector('input')?.placeholder).toBe('Title here');
  });
  it('anchors below, flips above and clamps inside the viewport', () => {
    const vp = { width: 800, height: 600 };
    expect(calendarAnchorPosition({ left: 100, top: 100, right: 200, bottom: 140 }, { width: 240, height: 120 }, vp)).toEqual({ left: 100, top: 140, placement: 'below' });
    expect(calendarAnchorPosition({ left: 700, top: 500, right: 780, bottom: 540 }, { width: 240, height: 120 }, vp)).toEqual({ left: 560, top: 380, placement: 'above' });
  });
});

describe('recurrence editor state (CALE-A13-F11)', () => {
  it('weekly defaults to the start weekday and the summary follows the rule', () => {
    const form = calendarDefaultRecurrenceForm(start);
    expect(form.weekdays).toEqual([1]);
    const a = calendarRecurrenceEditorState(form, start);
    expect(a.rrule).toContain('BYDAY=MO');
    expect(a.summary.length).toBeGreaterThan(0);
    const b = calendarRecurrenceEditorState({ ...form, interval: 2, endMode: 'count', count: 5 }, start);
    expect(b.summary).not.toBe(a.summary);
    expect(b.rrule).toContain('COUNT=5');
    expect(b.rrule).not.toContain('UNTIL');
    expect(calendarRecurrenceEditorState(form, start, { format: () => 'custom' }).summary).toBe('custom');
  });
});

describe('recurring edit and delete scopes (CALE-A13-F12, F13)', () => {
  const series: CalendarSeries = { id: 's', start, duration: 3_600_000, rrule: 'FREQ=DAILY;COUNT=5', title: 'Daily', exdates: [new Date(2026, 2, 4, 9)] };
  const day = (n: number) => new Date(2026, 2, n, 9);
  const titles = (list: CalendarSeries[]) => list.flatMap((x) => calendarSeriesOccurrences(x, new Date(2026, 2, 1), new Date(2026, 2, 31)).map((o) => `${o.start.getDate()}:${o.title}`));
  it('all keeps existing exceptions and the payload carries the scope', () => {
    const r = calendarRecurringUpdate(series, day(3), 'all', { title: 'Renamed' });
    expect(titles(r?.series ?? [])).toEqual(['2:Renamed', '3:Renamed', '5:Renamed', '6:Renamed']);
    expect(r?.payload.scope).toBe('all');
    expect(calendarRecurringUpdate(series, day(3), null, {})).toBeNull();
  });
  it('this detaches an override and following splits the series', () => {
    expect(titles(calendarRecurringUpdate(series, day(3), 'this', { title: 'One' })?.series ?? [])).toEqual(['2:Daily', '3:One', '5:Daily', '6:Daily']);
    expect(calendarRecurringUpdate(series, day(5), 'following', { title: 'Next' })?.series).toHaveLength(2);
  });
  it('delete this, following and all report affected dates', () => {
    const occ = [day(2), day(3), day(5), day(6)];
    const a = calendarRecurringDelete(series, day(3), 'this', occ);
    expect(a.series?.exdates).toHaveLength(2);
    expect(a.payload.affected).toEqual([day(3)]);
    const b = calendarRecurringDelete(series, day(5), 'following', occ);
    expect(titles(b.series ? [b.series] : [])).toEqual(['2:Daily', '3:Daily']);
    expect(b.payload.affected).toEqual([day(5), day(6)]);
    const c = calendarRecurringDelete(series, day(3), 'all', occ);
    expect(c.series).toBeNull();
  });
});

describe('resource and reminder fields (CALE-A13-F14, F15)', () => {
  const res = [{ id: 'r1', label: 'Room 1' }, { id: 'r2', label: 'Room 2', disabled: true }, { id: 'r3', label: 'Room 3' }];
  it('lists configured resources, shows disabled ones and refuses them', () => {
    expect(calendarResourceOptions(res, ['r1', 'zz'], true).map((o) => [o.id, o.selected, o.disabled])).toEqual([['r1', true, false], ['r2', false, true], ['r3', false, false]]);
    expect(calendarToggleResource(res, ['r1'], 'r2', true)).toEqual(['r1']);
    expect(calendarToggleResource(res, ['r1'], 'r3', true)).toEqual(['r1', 'r3']);
    expect(calendarToggleResource(res, ['r1'], 'r3', false)).toEqual(['r3']);
    expect(calendarToggleResource(res, ['r1'], 'unknown', true)).toEqual(['r1']);
  });
  it('reminders reject duplicates and honour the maximum', () => {
    const a = calendarAddReminder([], { offsetMinutes: 10, method: 'popup' }, 2);
    expect(a.list).toEqual([{ offsetMinutes: 10, method: 'popup' }]);
    expect(calendarAddReminder(a.list, { offsetMinutes: 10, method: 'email' }, 2).error).toBe('duplicate');
    const b = calendarAddReminder(a.list, { offsetMinutes: 60, method: 'email' }, 2);
    expect(b.list.map((r) => r.offsetMinutes)).toEqual([60, 10]);
    expect(calendarAddReminder(b.list, { offsetMinutes: 5, method: 'popup' }, 2).error).toBe('max');
    expect(calendarAddReminder([], { offsetMinutes: -1, method: 'popup' }, 2).error).toBe('invalid');
    expect(CALENDAR_REMINDER_PRESETS).toContain(15);
  });
});

describe('controlled state (CALE-A13-F20)', () => {
  it('controlled mode requests the change without mutating the store', () => {
    const store: string[] = [];
    const seen: string[] = [];
    const run = (controlled: boolean, guard?: () => boolean) =>
      calendarControlledChange({ type: 'create', event: 'x' }, { controlled, guard: guard ?? null, onChange: (c) => seen.push(`${c.type}:${c.event}`), mutate: (c) => store.push(c.event) });
    expect(run(true)).toBe('requested');
    expect(store).toEqual([]);
    expect(run(false)).toBe('applied');
    expect(store).toEqual(['x']);
    expect(run(true, () => false)).toBe('vetoed');
    expect(seen).toEqual(['create:x', 'create:x']);
  });
});

describe('async validation (CALE-A13-F22)', () => {
  const rule = (delay: Promise<void>, message: string | null, severity?: 'warning') => ({ id: 'r', severity, check: async () => (await delay, message) });
  it('warn allows saving after acknowledging; block prevents it', async () => {
    const warn = new CalendarAsyncValidator<number>([rule(Promise.resolve(), 'busy', 'warning')], { policy: 'warn', hasOverlap: () => true });
    const w = await warn.validate(1);
    expect([w?.canSave, w?.needsAcknowledge, w?.warnings.length]).toEqual([true, true, 2]);
    const block = new CalendarAsyncValidator<number>([], { policy: 'block', hasOverlap: () => true });
    const b = await block.validate(1);
    expect([b?.canSave, b?.errors[0]?.rule]).toEqual([false, 'overlap']);
  });
  it('discards stale results', async () => {
    let release: () => void = () => undefined;
    const gate = new Promise<void>((r) => (release = r));
    const v = new CalendarAsyncValidator<number>([{ id: 'slow', check: async (n) => (n === 1 ? (await gate, 'old') : null) }]);
    const first = v.validate(1);
    const second = await v.validate(2);
    release();
    expect(await first).toBeNull();
    expect(second?.canSave).toBe(true);
  });
});

describe('editor presentation (CALE-A13-F26)', () => {
  it('goes full screen below the breakpoint and otherwise keeps the mode and width', () => {
    const o = { editorMode: 'drawer' as const, editorBreakpoint: 640, editorWidth: 420 };
    expect(calendarEditorLayout(500, o)).toEqual({ mode: 'fullscreen', width: '100%' });
    expect(calendarEditorLayout(1000, o)).toEqual({ mode: 'drawer', width: 420 });
    expect(calendarEditorLayout(700, { ...o, editorWidth: 900 }).width).toBe(700);
  });
  it('the drawer picks the side that does not cover the slot', () => {
    expect(calendarDrawerSide({ left: 50, right: 300 }, 1000, 400)).toBe('end');
    expect(calendarDrawerSide({ left: 600, right: 900 }, 1000, 400)).toBe('start');
    expect(calendarDrawerSide({ left: 200, right: 700 }, 1000, 400)).toBe('end');
  });
});
