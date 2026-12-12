import { describe, expect, it } from 'vitest';
import { buildCalendarQuickAdd, calendarAnchorPosition, calendarRecurrenceEditorState, calendarRecurringDelete, calendarRecurringUpdate, openCalendarQuickAdd } from './editor-rules.js';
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
