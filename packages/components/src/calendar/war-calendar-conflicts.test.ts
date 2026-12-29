import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarOptions } from './war-calendar.js';

let host: HTMLElement;
let calendar: WarCalendar;
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  calendar.destroy();
  document.body.replaceChildren();
});

const at = (hour: number, minute = 0): Date => new Date(2025, 2, 12, hour, minute);
const event = (id: string, from: Date, to: Date, resource: string, extra: Record<string, unknown> = {}) => ({ id, title: `Event ${id}`, start: from, end: to, resourceIds: [resource], extendedProps: extra });
const rooms = [{ id: 'r1', title: 'Room 1' }, { id: 'r2', title: 'Room 2' }];
const events = [event('a', at(9), at(10), 'r2'), event('b', at(9, 30), at(11), 'r2'), event('c', at(11), at(12), 'r2'), event('d', at(9), at(10), 'r1')];
const base: WarCalendarOptions = { initialWidth: 700, initialHeight: 500, view: 'week', date: at(0), events, resources: rooms, conflictDetection: { enabled: true } };

function make(options: WarCalendarOptions = {}): WarCalendar {
  calendar = new WarCalendar(host, { ...base, ...options });
  calendar.mount();
  return calendar;
}
const marked = (): string[] => [...new Set([...host.querySelectorAll<HTMLElement>('[data-conflict]')].map((el) => el.dataset['eventId']!))].sort();
const shows = (ids: string[]): Promise<void> => vi.waitFor(() => expect(marked()).toEqual(ids));

describe('conflict detection', () => {
  it('pairs only events of one resource, and touching ones are free', async () => {
    expect(await make().checkConflicts()).toEqual([{ a: 'a', b: 'b', resourceId: 'r2', start: at(9, 30), end: at(10) }]);
  });

  it('pairs any two events with the global scope', async () => {
    const found = await make({ conflictDetection: { enabled: true, scope: 'global' } }).checkConflicts();
    expect(found.map((c) => c.a + c.b).sort()).toEqual(['ab', 'ad', 'bd']);
  });

  it('marks the events with a class, an attribute and a sign', async () => {
    make();
    await shows(['a', 'b']);
    const first = host.querySelector('[data-event-id="a"]')!;
    expect(first.classList.contains('war-calendar__event--conflict')).toBe(true);
    expect(first.querySelector('.war-calendar__conflict-sign')!.textContent).toBe('! ');
  });

  it('describes the event with the ids and times of the others, and keeps what described it', async () => {
    make({ eventDidMount: ({ element }) => element.setAttribute('aria-describedby', 'own') });
    await shows(['a', 'b']);
    const described = (): string[] => host.querySelector('[data-event-id="a"]')!.getAttribute('aria-describedby')!.split(' ');
    const [own, ours] = described();
    expect(own).toBe('own');
    expect(document.getElementById(ours!)!.textContent).toMatch(/^Conflicts with 1 event: Event b \(b, Mar 12, 9:30.*11:00/);
    calendar.setOptions({ conflictIndicator: { enabled: false } });
    calendar.flush();
    await shows([]);
    expect(host.querySelector('[data-event-id="a"]')!.getAttribute('aria-describedby')).toBe('own');
  });

  it('shows that text on focus and on hover, unless the tooltip is off', async () => {
    make();
    await shows(['a', 'b']);
    const tooltip = (): string | undefined => host.querySelector('.war-calendar__conflict-tooltip')?.textContent;
    const first = (): HTMLElement => host.querySelector<HTMLElement>('[data-event-id="a"]')!;
    first().focus();
    expect(tooltip()).toContain('Event b');
    first().blur();
    expect(tooltip()).toBeUndefined();
    first().dispatchEvent(new Event('pointerover', { bubbles: true }));
    expect(tooltip()).toContain('Event b');
    calendar.setOptions({ conflictIndicator: { tooltip: false } });
    calendar.flush();
    await vi.waitFor(() => expect(tooltip()).toBeUndefined());
    first().focus();
    expect(tooltip()).toBeUndefined();
  });

  it('marks the events of the "more" list when it opens', async () => {
    make({ view: 'month', maxEventsPerDay: 1 });
    await vi.waitFor(() => expect(host.querySelector('[data-conflict]')).not.toBeNull());
    host.querySelector<HTMLElement>('.war-calendar__more')!.click();
    await vi.waitFor(() => {
      const list = host.querySelector('[aria-label^="Events on"]')!;
      expect([...list.querySelectorAll<HTMLElement>('[data-conflict]')].map((el) => el.dataset['eventId']).sort()).toEqual(['a', 'b']);
    });
  });

  it('checks every event held without a range, and a series where it is drawn', async () => {
    const later = (day: number, hour: number): Date => new Date(2025, 2, day, hour);
    make({ events: [event('x', later(26, 9), later(26, 10), 'r2'), event('y', later(26, 9), later(26, 10), 'r2')] });
    expect(await calendar.checkConflicts()).toHaveLength(1);
    expect(await calendar.checkConflicts({ start: later(10, 0), end: later(17, 0) })).toEqual([]);
    expect(await calendar.checkConflicts({ start: later(26, 0), end: later(27, 0) })).toHaveLength(1);
    calendar.addEvent({ ...event('s', later(10, 9), later(10, 10), 'r1'), recurrence: { freq: 'daily', count: 5 } });
    calendar.addEvent(event('z', at(9, 30), at(10), 'r1'));
    expect(await calendar.checkConflicts()).toHaveLength(2);
  });

  it('reports after the first draw and after each change that alters the result', async () => {
    const seen: number[] = [];
    calendar = new WarCalendar(host, base);
    calendar.on('conflictsdetected', (d) => void seen.push(d.conflicts.length));
    calendar.mount();
    await shows(['a', 'b']);
    calendar.updateEvent('a', { title: 'Renamed' });
    calendar.flush();
    calendar.removeEvent('b');
    calendar.flush();
    await shows([]);
    await vi.waitFor(() => expect(seen).toEqual([1, 0]));
  });

  it('clears the marks when detection is turned off', async () => {
    make();
    await shows(['a', 'b']);
    calendar.setOptions({ conflictDetection: { enabled: false } });
    calendar.flush();
    await shows([]);
  });

  it('marks nothing and reports nothing without the option', async () => {
    const heard = vi.fn();
    calendar = new WarCalendar(host, { ...base, conflictDetection: null });
    calendar.on('conflictsdetected', heard);
    calendar.mount();
    await new Promise((done) => setTimeout(done, 30));
    expect(marked()).toEqual([]);
    expect(heard).not.toHaveBeenCalled();
  });
});

describe('capacity', () => {
  it('counts the load of a range outside the visible one', async () => {
    const day = (hour: number): Date => new Date(2025, 2, 26, hour);
    make({ events: [event('a', day(9), day(10), 'r2'), event('b', day(9), day(10), 'r2')], resources: [{ id: 'r2', title: 'Room 2', capacity: 1 }] });
    expect(await calendar.getResourceLoad('r2', day(0), day(23))).toMatchObject({ peak: 2, exceeded: true });
  });

  it('lets overlapping events share a resource up to its capacity, at each moment', async () => {
    make({ resources: [{ id: 'r2', title: 'Room 2', capacity: 2 }] });
    expect(await calendar.checkConflicts()).toEqual([]);
    expect(await calendar.getResourceLoad('r2', at(8), at(13))).toMatchObject({ peak: 2, capacity: 2, exceeded: false });
  });

  it('counts the load of each event and reports the resource over capacity', async () => {
    const over: unknown[] = [];
    calendar = new WarCalendar(host, { ...base, events: [event('a', at(9), at(10), 'r2', { load: 2 }), event('b', at(9, 30), at(11), 'r2')], resources: [{ id: 'r2', title: 'Room 2', capacity: 2 }] });
    calendar.on('capacityexceeded', (d) => void over.push(d));
    calendar.mount();
    await vi.waitFor(() => expect(over).toEqual([{ resourceId: 'r2', peak: 3, capacity: 2, start: at(9, 30) }]));
    await shows(['a', 'b']);
  });
});

describe('the text of a conflict', () => {
  const day = (hour: number): Date => new Date(Date.UTC(2025, 2, 12, hour));
  const text = (): string => host.querySelector('[data-event-id="a"] .war-calendar__conflict-text')!.textContent;

  it('names only the real days of an all-day event', async () => {
    make({ view: 'month', events: [{ ...event('a', at(0), at(0), 'r2'), end: undefined, allDay: true }, { ...event('b', at(0), at(0), 'r2'), end: undefined, allDay: true }] });
    await shows(['a', 'b']);
    expect(text()).toBe('Conflicts with 1 event: Event b (b, Mar 12)');
  });

  it('gives the times in the time zone of the calendar, as the event does', async () => {
    make({ timeZone: 'Asia/Tokyo', date: day(0), events: [event('a', day(1), day(2), 'r2'), event('b', day(1), day(2), 'r2')] });
    await shows(['a', 'b']);
    expect(host.querySelector('[data-event-id="a"]')!.getAttribute('aria-label')).toContain('10:00');
    expect(text()).toMatch(/10:00.*11:00/);
  });
});
