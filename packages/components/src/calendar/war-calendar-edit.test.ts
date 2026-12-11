import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarEventMap } from './war-calendar.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let hit: Element | null = null;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12));
  host = document.createElement('div');
  document.body.append(host);
  (document as unknown as { elementFromPoint: () => Element | null }).elementFromPoint = () => hit;
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  hit = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const EVENTS = [
  { id: 'e1', title: 'Standup', start: '2024-02-29T10:00', end: '2024-02-29T11:00' },
  { id: 'e2', title: 'Lunch', start: '2024-02-29T12:00', end: '2024-02-29T13:00' },
];
const make = (options: ConstructorParameters<typeof WarCalendar>[1] = {}): WarCalendar => {
  calendar = new WarCalendar(host, { view: 'week', editable: true, events: EVENTS, ...options });
  calendar.mount();
  return calendar;
};
const record = <K extends keyof WarCalendarEventMap>(c: WarCalendar, type: K): WarCalendarEventMap[K][] => {
  const list: WarCalendarEventMap[K][] = [];
  c.on(type, (detail) => {
    list.push(detail);
  });
  return list;
};
const slot = (iso: string, time: string): HTMLElement =>
  host.querySelector(`.war-calendar__slot[data-date="${iso}"][data-time="${time}"]`) as HTMLElement;
const ev = (id: string): HTMLElement => host.querySelector(`.war-calendar__event[data-event-id="${id}"]`) as HTMLElement;
const fire = (target: EventTarget, type: string, init: MouseEventInit = {}): void => {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...init }));
};
const drag = (from: HTMLElement, to: HTMLElement, dy: number, init: MouseEventInit = {}): void => {
  hit = from;
  fire(from, 'pointerdown', { clientX: 0, clientY: 0 });
  hit = to;
  fire(document, 'pointermove', { clientX: 20, clientY: dy, ...init });
  fire(document, 'pointerup', { clientX: 20, clientY: dy, ...init });
};
const times = (c: WarCalendar, id: string): [Date, Date | null] => {
  const e = c.getEventById(id);
  return [e?.start as Date, e?.end ?? null];
};
const at = (d: number, h: number, m = 0): Date => new Date(2024, 1, d, h, m);

describe('CALE-A12-F01 drag an event to a new time in the same day', () => {
  it('moves by the dragged distance, snapped to the slot', () => {
    const c = make();
    drag(ev('e1'), slot('2024-02-29', '10:00'), 48);
    expect(times(c, 'e1')).toEqual([at(29, 11), at(29, 12)]);
  });

  it('snaps small drags to the nearest slot', () => {
    const c = make();
    drag(ev('e1'), slot('2024-02-29', '10:00'), 30);
    expect(times(c, 'e1')[0]).toEqual(at(29, 10, 30));
  });
});

describe('CALE-A12-F02 drag across days', () => {
  it('moves to the column under the pointer', () => {
    const c = make();
    drag(ev('e1'), slot('2024-03-01', '10:00'), 0);
    expect(times(c, 'e1')).toEqual([new Date(2024, 2, 1, 10), new Date(2024, 2, 1, 11)]);
  });
});

describe('CALE-A12-F03 and F04 resizing', () => {
  it('resizes the end edge through the handle', () => {
    const c = make();
    const handle = ev('e1').querySelector<HTMLElement>('.war-calendar__resize-handle[data-edge="end"]') as HTMLElement;
    expect(handle).not.toBeNull();
    const resized = record(c, 'eventresize');
    drag(handle, slot('2024-02-29', '11:00'), 24 * 2);
    expect(times(c, 'e1')).toEqual([at(29, 10), at(29, 12)]);
    expect(resized[0]?.side).toBe('end');
  });

  it('resizes the start edge and never inverts the event', () => {
    const c = make();
    const handle = ev('e1').querySelector<HTMLElement>('.war-calendar__resize-handle[data-edge="start"]') as HTMLElement;
    drag(handle, slot('2024-02-29', '09:00'), -24);
    expect(times(c, 'e1')).toEqual([at(29, 9, 30), at(29, 11)]);
    drag(ev('e1').querySelector<HTMLElement>('.war-calendar__resize-handle[data-edge="start"]') as HTMLElement, slot('2024-02-29', '12:00'), 24 * 20);
    const [start, end] = times(c, 'e1');
    expect((end as Date).getTime()).toBeGreaterThan(start.getTime());
  });

  it('adds no handles when durations are not editable', () => {
    make({ eventDurationEditable: false });
    expect(host.querySelector('.war-calendar__resize-handle')).toBeNull();
  });
});

describe('CALE-A12-F05 snap to duration', () => {
  it('snaps to snapMinutes', () => {
    const c = make({ snapMinutes: 15 });
    drag(ev('e1'), slot('2024-02-29', '10:00'), 14);
    expect(times(c, 'e1')[0]).toEqual(at(29, 10, 15));
  });
});

describe('CALE-A12-F10 per-event and per-source editability', () => {
  it('blocks events flagged editable:false, startEditable:false and durationEditable:false', () => {
    const c = make({
      events: [
        { id: 'a', title: 'A', start: '2024-02-29T10:00', end: '2024-02-29T11:00', extendedProps: { editable: false } },
        { id: 'b', title: 'B', start: '2024-02-29T14:00', end: '2024-02-29T15:00', extendedProps: { startEditable: false } },
        { id: 'c', title: 'C', start: '2024-02-29T16:00', end: '2024-02-29T17:00', extendedProps: { durationEditable: false } },
      ],
    });
    drag(ev('a'), slot('2024-02-29', '10:00'), 48);
    drag(ev('b'), slot('2024-02-29', '14:00'), 48);
    expect(times(c, 'a')[0]).toEqual(at(29, 10));
    expect(times(c, 'b')[0]).toEqual(at(29, 14));
    expect(ev('c').querySelector('.war-calendar__resize-handle')).toBeNull();
    expect(ev('a').querySelector('.war-calendar__resize-handle')).toBeNull();
  });

  it('does not edit anything in read-only mode', () => {
    const c = make({ readOnly: true });
    drag(ev('e1'), slot('2024-02-29', '10:00'), 48);
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
  });
});

describe('CALE-A12-F11, F12 and F13 constraints', () => {
  it('enforces min and max duration', () => {
    const c = make({ eventMinDuration: 60, eventMaxDuration: 120 });
    const rejected = record(c, 'eventrejected');
    drag(ev('e1').querySelector<HTMLElement>('.war-calendar__resize-handle[data-edge="end"]') as HTMLElement, slot('2024-02-29', '10:00'), -24);
    drag(ev('e1').querySelector<HTMLElement>('.war-calendar__resize-handle[data-edge="end"]') as HTMLElement, slot('2024-02-29', '10:00'), 24 * 6);
    expect(rejected.map((r) => r.reason)).toEqual(['min-duration', 'max-duration']);
    expect(times(c, 'e1')[1]).toEqual(at(29, 11));
  });

  it('keeps events inside business hours', () => {
    const c = make({ businessHours: true, eventConstrainToBusinessHours: true });
    const rejected = record(c, 'eventrejected');
    drag(ev('e1'), slot('2024-02-29', '10:00'), -24 * 6);
    expect(rejected[0]?.reason).toBe('business-hours');
    drag(ev('e1'), slot('2024-02-29', '10:00'), 48);
    expect(times(c, 'e1')[0]).toEqual(at(29, 11));
  });

  it('rejects overlaps when eventOverlap is off', () => {
    const c = make({ eventOverlap: false });
    const rejected = record(c, 'eventrejected');
    drag(ev('e1'), slot('2024-02-29', '10:00'), 24 * 3);
    expect(rejected[0]?.reason).toBe('overlap');
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
  });
});

describe('CALE-A12-F14 and F15 validation and revert', () => {
  it('rejects synchronously when eventAllow returns false', () => {
    const c = make({ eventAllow: () => false });
    const rejected = record(c, 'eventrejected');
    drag(ev('e1'), slot('2024-02-29', '10:00'), 48);
    expect(rejected[0]?.reason).toBe('not-allowed');
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
  });

  it('applies optimistically and rolls back when an async validation fails', async () => {
    let resolve!: (value: boolean) => void;
    const c = make({ eventAllow: () => new Promise<boolean>((r) => (resolve = r)) });
    const rejected = record(c, 'eventrejected');
    drag(ev('e1'), slot('2024-02-29', '10:00'), 48);
    expect(times(c, 'e1')[0]).toEqual(at(29, 11));
    resolve(false);
    await Promise.resolve();
    await Promise.resolve();
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
    expect(rejected[0]?.reason).toBe('not-allowed');
  });

  it('keeps the change when the async validation passes and exposes revert()', async () => {
    const c = make({ eventAllow: () => Promise.resolve(true) });
    const drops = record(c, 'eventdrop');
    drag(ev('e1'), slot('2024-02-29', '10:00'), 48);
    await Promise.resolve();
    await Promise.resolve();
    expect(times(c, 'e1')[0]).toEqual(at(29, 11));
    drops[0]?.revert();
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
  });
});

describe('CALE-A12-F16 copy on modifier', () => {
  it('copies instead of moving when the modifier is held', () => {
    const c = make({ copyModifier: 'ctrl' });
    drag(ev('e1'), slot('2024-02-29', '10:00'), 48, { ctrlKey: true });
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
    expect(c.getEvents().filter((e) => e.title === 'Standup')).toHaveLength(2);
  });
});

describe('CALE-A12-F06 and F26 ghost, cancel and lifecycle', () => {
  it('shows a ghost while dragging and fires start and stop', () => {
    const c = make();
    const start = record(c, 'eventdragstart');
    const stop = record(c, 'eventdragstop');
    hit = ev('e1');
    fire(ev('e1'), 'pointerdown', { clientX: 0, clientY: 0 });
    hit = slot('2024-02-29', '14:00');
    fire(document, 'pointermove', { clientX: 20, clientY: 48 });
    expect(host.querySelector('.war-calendar__ghost')).not.toBeNull();
    expect(ev('e1').dataset.dragging).toBe('');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(host.querySelector('.war-calendar__ghost')).toBeNull();
    expect(start).toHaveLength(1);
    expect(stop[0]?.cancelled).toBe(true);
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
  });

  it('skips the ghost when dragGhost is off and undoes the last change', () => {
    const c = make({ dragGhost: false });
    hit = ev('e1');
    fire(ev('e1'), 'pointerdown', { clientX: 0, clientY: 0 });
    hit = slot('2024-02-29', '14:00');
    fire(document, 'pointermove', { clientX: 20, clientY: 48 });
    expect(host.querySelector('.war-calendar__ghost')).toBeNull();
    fire(document, 'pointerup');
    expect(times(c, 'e1')[0]).toEqual(at(29, 11));
    expect(c.undoEdit()).toBe(true);
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
    expect(c.undoEdit()).toBe(false);
  });
});

describe('CALE-A12-F07 and F08 keyboard move and resize', () => {
  const press = (el: HTMLElement, k: string, init: KeyboardEventInit = {}): void => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, altKey: true, ...init }));
  };

  it('moves with Alt+arrows and resizes with Alt+Shift+Up/Down', () => {
    const c = make();
    press(ev('e1'), 'ArrowDown');
    expect(times(c, 'e1')).toEqual([at(29, 10, 30), at(29, 11, 30)]);
    press(ev('e1'), 'ArrowRight');
    expect(times(c, 'e1')[0]).toEqual(new Date(2024, 2, 1, 10, 30));
    press(ev('e1'), 'ArrowDown', { shiftKey: true });
    expect(times(c, 'e1')[1]).toEqual(new Date(2024, 2, 1, 12, 0));
  });

  it('ignores plain arrows and mirrors horizontal moves in RTL', () => {
    const c = make({ direction: 'rtl' });
    ev('e1').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(times(c, 'e1')[0]).toEqual(at(29, 10));
    press(ev('e1'), 'ArrowRight');
    expect(times(c, 'e1')[0]).toEqual(at(28, 10));
  });
});
