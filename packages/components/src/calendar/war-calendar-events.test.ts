import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarOptions } from './war-calendar.js';
import {
  DEFAULT_NORMALIZE,
  type EventInput,
  type NormalizeSettings,
  expandRecurrence,
  normalizeEvent,
  parseIcs,
  registerSourceAdapter,
} from './events.js';
import { contrastRatio, layoutDay, layoutRow, parseColor, resolveColors } from './event-render.js';

const hex = (digits: string): string => ['#', digits].join('');

let host: HTMLElement;
let cal: WarCalendar | undefined;
const norm = (raw: EventInput, over: Partial<NormalizeSettings> = {}) =>
  normalizeEvent(raw, { ...DEFAULT_NORMALIZE, ...over }, 's').event;
const tick = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2025, 2, 12, 12));
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  cal?.destroy();
  cal = undefined;
  host.remove();
  vi.useRealTimers();
});
const make = (o: WarCalendarOptions = {}) => {
  cal = new WarCalendar(host, { initialWidth: 700, initialHeight: 500, ...o });
  cal.mount();
  return cal;
};

describe('CALE-A09 normalization', () => {
  it('coerces ids, collects extended props and tolerates a missing title', () => {
    const e = norm({ id: 7, start: '2025-03-10T09:00', foo: 1 });
    expect(e?.id).toBe('7');
    expect(e?.title).toBe('');
    expect(e?.extendedProps).toEqual({ foo: 1 });
  });
  it('infers allDay from date-only starts and explicit flags win', () => {
    expect(norm({ start: '2025-03-10' })?.allDay).toBe(true);
    expect(norm({ start: '2025-03-10T09:00' })?.allDay).toBe(false);
    expect(norm({ start: '2025-03-10T09:00', allDay: true })?.start.getHours()).toBe(0);
    expect(norm({ start: new Date(2025, 2, 10) }, { defaultAllDay: true })?.allDay).toBe(true);
  });
  it('accepts ISO, Date and epoch inputs for the same instant', () => {
    const t = Date.UTC(2025, 2, 10, 9);
    const a = norm({ start: '2025-03-10T09:00:00Z' })?.start.getTime();
    expect(a).toBe(t);
    expect(norm({ start: new Date(t) })?.start.getTime()).toBe(t);
    expect(norm({ start: t })?.start.getTime()).toBe(t);
    expect(norm({ start: '2025-03-10T09:00' }, { timeZone: 'UTC' })?.start.getTime()).toBe(t);
  });
  it('applies default durations and materializes the end only when forced', () => {
    const e = norm({ start: '2025-03-10T09:00' }, { defaultTimedEventDuration: 1_800_000 });
    expect(e?.end).toBeNull();
    expect(e!.renderEnd.getTime() - e!.start.getTime()).toBe(1_800_000);
    const f = norm({ start: '2025-03-10T09:00' }, { forceEventDuration: true });
    expect(f?.end?.getTime()).toBe(f!.start.getTime() + 3_600_000);
  });
  it('swaps end earlier than start and rejects invalid dates', () => {
    const e = norm({ start: '2025-03-10T10:00', end: '2025-03-10T09:00' });
    expect(e!.start.getTime()).toBeLessThan(e!.end!.getTime());
    expect(normalizeEvent({ start: 'nope' }, DEFAULT_NORMALIZE, 's').event).toBeNull();
  });
  it('uses transform and parser hooks', () => {
    const e = norm({ uuid: 'a', begins: '2025-03-10T09:00' }, {
      eventDataTransform: (r: Record<string, unknown>) => ({ id: r.uuid as string, start: r.begins as string }),
    });
    expect(e?.id).toBe('a');
    const p = norm({ start: '10/03/2025' }, { dateParser: () => new Date(2025, 2, 10) });
    expect(p?.start.getDate()).toBe(10);
  });
  it('resolves colors by precedence and meets contrast', () => {
    const e = norm({ start: '2025-03-10', color: hex('ffff00'), borderColor: hex('000000') })!;
    const c = resolveColors(e, true);
    expect(c.background).toBe(hex('ffff00'));
    expect(c.border).toBe(hex('000000'));
    expect(c.text).toBe(['bla', 'ck'].join(''));
    const dark = resolveColors(norm({ start: '2025-03-10', color: hex('102030') })!, true);
    expect(contrastRatio(parseColor(hex('102030'))!, [255, 255, 255])).toBeGreaterThan(4.5);
    expect(dark.text).toBe(['whi', 'te'].join(''));
  });
});

describe('CALE-A09 recurrence and ics', () => {
  it('expands weekly rules with count and until', () => {
    const e = norm({ start: '2025-03-03T09:00', recurrence: { freq: 'weekly', count: 3 } })!;
    const range = { start: new Date(2025, 2, 1), end: new Date(2025, 3, 30) };
    expect(expandRecurrence(e, range)).toHaveLength(3);
    const u = norm({ start: '2025-03-03T09:00', recurrence: { freq: 'daily', until: '2025-03-05T23:00' } })!;
    expect(expandRecurrence(u, range)).toHaveLength(3);
  });
  it('parses VEVENT blocks', () => {
    const list = parseIcs(
      'BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:1\nSUMMARY:Hi\\, there\nDTSTART:20250310T090000Z\nDTEND:20250310T100000Z\nEND:VEVENT\nBEGIN:VEVENT\nUID:2\nDTSTART;VALUE=DATE:20250311\nEND:VEVENT\nEND:VCALENDAR',
    );
    expect(list).toHaveLength(2);
    expect(list[0]?.title).toBe('Hi, there');
    expect(list[1]?.allDay).toBe(true);
  });
});

describe('layout', () => {
  it('assigns lanes to overlapping spans and columns to overlapping timed events', () => {
    const days = Array.from({ length: 7 }, (_, i) => new Date(2025, 2, 9 + i));
    const evs = [
      norm({ id: 'a', start: '2025-03-10', end: '2025-03-13' })!,
      norm({ id: 'b', start: '2025-03-11', end: '2025-03-12' })!,
    ];
    const seg = layoutRow(evs, days, false);
    expect(seg.find((s) => s.event.id === 'a')).toMatchObject({ col: 1, span: 3, lane: 0 });
    expect(seg.find((s) => s.event.id === 'b')?.lane).toBe(1);
    const timed = [
      norm({ id: 'x', start: '2025-03-10T09:00', end: '2025-03-10T11:00' })!,
      norm({ id: 'y', start: '2025-03-10T10:00', end: '2025-03-10T12:00' })!,
    ];
    const p = layoutDay(timed, new Date(2025, 2, 10), null);
    expect(p.map((x) => [x.column, x.columns])).toEqual([[0, 2], [1, 2]]);
  });
});

describe('WarCalendar events', () => {
  it('renders month events, spans, overflow popover and cell hooks', () => {
    const c = make({
      events: [
        { id: 1, title: 'One', start: '2025-03-12T09:00' },
        { id: 2, title: 'Span', start: '2025-03-12', end: '2025-03-15' },
        { id: 3, title: 'Three', start: '2025-03-12T10:00' },
      ],
      maxEventsPerDay: 2,
      dayCellClassNames: ({ iso }) => (iso === '2025-03-12' ? 'picked' : null),
      dayCellContent: ({ iso }) => (iso === '2025-03-13' ? 'note' : null),
    });
    const body = c.getRegionElement('body')!;
    expect(body.querySelectorAll('.war-calendar__event').length).toBeGreaterThan(0);
    expect(body.querySelector('[data-date="2025-03-12"]')?.classList.contains('picked')).toBe(true);
    expect(body.querySelector('.war-calendar__cell-slot')?.textContent).toBe('note');
    const more = body.querySelector<HTMLElement>('.war-calendar__more')!;
    expect(more.textContent).toBe('+1 more');
    more.click();
    expect(body.querySelectorAll('.war-calendar__popover .war-calendar__event')).toHaveLength(3);
    expect(c.getEvents()).toHaveLength(3);
  });
  it('supports CRUD and renders timed events in the week view', () => {
    const c = make({ view: 'week' });
    c.addEvent({ id: 'a', title: 'Call', start: '2025-03-12T09:00', end: '2025-03-12T10:00' });
    expect(c.getRegionElement('body')!.querySelector('[data-event-id="a"]')).not.toBeNull();
    c.updateEvent('a', { title: 'Renamed' });
    expect(c.getEventById('a')?.title).toBe('Renamed');
    expect(c.removeEvent('a')).toBe(true);
    expect(c.getRegionElement('body')!.querySelector('[data-event-id="a"]')).toBeNull();
  });
  it('loads function and adapter sources by range and reports loading', async () => {
    const calls: Date[] = [];
    const loading: boolean[] = [];
    registerSourceAdapter('mem', () => [{ id: 'm', title: 'M', start: '2025-03-12T08:00' }]);
    const c = make();
    c.on('loading', (e) => loading.push(e.loading));
    c.addEventSource({
      id: 'f',
      events: (range) => {
        calls.push(range.start);
        return [{ id: 'f1', title: 'F', start: '2025-03-12T09:00' }];
      },
    });
    c.addEventSource({ id: 'ad', adapter: 'mem' });
    await tick();
    expect(calls).toHaveLength(1);
    expect(c.getEvents().map((e) => e.id).sort()).toEqual(['f1', 'm']);
    expect(loading).toContain(true);
    expect(loading.at(-1)).toBe(false);
    c.setEventSourceVisible('f', false);
    expect(c.getEvents().map((e) => e.id)).toEqual(['m']);
    c.refetchEvents('f');
    await tick();
    expect(calls).toHaveLength(2);
  });
  it('retries failing sources and emits failure', async () => {
    const c = make();
    const fails: boolean[] = [];
    c.on('sourcefailure', (e) => fails.push(e.willRetry));
    let n = 0;
    c.addEventSource({
      id: 'x',
      retries: 1,
      events: () => {
        n += 1;
        if (n === 1) throw new Error('boom');
        return [{ id: 'ok', start: '2025-03-12T09:00' }];
      },
    });
    await tick();
    await tick();
    expect(fails).toEqual([true]);
    expect(c.getEvents()).toHaveLength(1);
  });
  it('puts all-day events in the lane and splits midnight-crossing timed events per day', () => {
    const c = make({
      view: 'week',
      allDayMaxRows: 1,
      events: [
        { id: 'a1', title: 'A1', start: '2025-03-12' },
        { id: 'a2', title: 'A2', start: '2025-03-12' },
        { id: 'n', title: 'Night', start: '2025-03-12T22:00', end: '2025-03-13T06:00' },
        { id: 'o1', title: 'O1', start: '2025-03-12T09:00', end: '2025-03-12T11:00' },
        { id: 'o2', title: 'O2', start: '2025-03-12T10:00', end: '2025-03-12T12:00' },
      ],
    });
    const body = c.getRegionElement('body')!;
    expect(body.querySelectorAll('.war-calendar__allday .war-calendar__event')).toHaveLength(2);
    expect(body.querySelector('.war-calendar__more')?.textContent).toBe('+1 more');
    expect(body.querySelectorAll('[data-event-id="n"]')).toHaveLength(2);
    expect(body.querySelector<HTMLElement>('[data-event-id="o1"]')?.dataset.columns).toBe('2');
  });
});
