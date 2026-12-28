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

  it('marks the events with a class, an attribute and a named sign', async () => {
    make();
    await shows(['a', 'b']);
    const first = host.querySelector('[data-event-id="a"]')!;
    expect(first.classList.contains('war-calendar__event--conflict')).toBe(true);
    expect(first.querySelector('.war-calendar__conflict-sign')!.getAttribute('aria-label')).toBe('Conflicts with Event b');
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
