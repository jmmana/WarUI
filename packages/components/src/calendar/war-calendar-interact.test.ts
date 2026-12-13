import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarEventMap } from './war-calendar.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let hit: Element | null = null;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12)); // Thursday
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

const make = (options: ConstructorParameters<typeof WarCalendar>[1]): WarCalendar => {
  calendar = new WarCalendar(host, options);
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
const day = (iso: string): HTMLElement => host.querySelector(`td.war-calendar__day[data-date="${iso}"]`) as HTMLElement;
const slot = (iso: string, time: string): HTMLElement =>
  host.querySelector(`.war-calendar__slot[data-date="${iso}"][data-time="${time}"]`) as HTMLElement;
const fire = (target: EventTarget, type: string, init: MouseEventInit = {}): void => {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...init }));
};
const gesture = (from: HTMLElement, to: HTMLElement, from2 = { x: 0, y: 0 }, to2 = { x: 40, y: 40 }): void => {
  hit = from;
  fire(from, 'pointerdown', { clientX: from2.x, clientY: from2.y });
  hit = to;
  fire(document, 'pointermove', { clientX: to2.x, clientY: to2.y });
  fire(document, 'pointerup', { clientX: to2.x, clientY: to2.y });
};
const key = (target: HTMLElement, k: string, init: KeyboardEventInit = {}): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
};

describe('CALE-A02-F18 date click and range selection', () => {
  it('emits dateclick for an enabled day', () => {
    const c = make({});
    const seen = record(c, 'dateclick');
    day('2024-02-10').click();
    expect(seen).toHaveLength(1);
    expect(seen[0]?.date).toEqual(new Date(2024, 1, 10));
    expect(seen[0]?.iso).toBe('2024-02-10');
  });

  it('selects a range by dragging across days', () => {
    const c = make({ selectable: true });
    const selected = record(c, 'select');
    gesture(day('2024-02-12'), day('2024-02-14'));
    expect(selected).toHaveLength(1);
    expect(selected[0]?.start).toEqual(new Date(2024, 1, 12));
    expect(selected[0]?.end).toEqual(new Date(2024, 1, 15));
    expect(day('2024-02-13').dataset.selected).toBe('');
    expect(c.getSelection()?.allDay).toBe(true);
  });

  it('orders a backwards drag and clears with unselect', () => {
    const c = make({ selectable: true });
    const unselected = vi.fn();
    c.on('unselect', unselected);
    gesture(day('2024-02-14'), day('2024-02-12'));
    expect(c.getSelection()?.start).toEqual(new Date(2024, 1, 12));
    c.unselect();
    expect(c.getSelection()).toBeNull();
    expect(host.querySelector('[data-selected]')).toBeNull();
    expect(unselected).toHaveBeenCalled();
  });

  it('keeps the selection across re-renders', () => {
    const c = make({ selectable: true });
    c.select(new Date(2024, 1, 5), new Date(2024, 1, 7), true);
    c.refresh();
    expect(day('2024-02-05').dataset.selected).toBe('');
    expect(day('2024-02-07').dataset.selected).toBeUndefined();
  });

  it('ignores selection when read-only and honours selectAllow', () => {
    const c = make({ selectable: true, selectAllow: (r) => r.end.getDate() - r.start.getDate() <= 1 });
    gesture(day('2024-02-12'), day('2024-02-16'));
    expect(c.getSelection()).toBeNull();
    c.setOptions({ readOnly: true });
    c.flush();
    gesture(day('2024-02-12'), day('2024-02-12'));
    expect(c.getSelection()).toBeNull();
  });
});

describe('CALE-A02-F21 valid range and disabled dates', () => {
  it('marks dates outside the range and disabled ones', () => {
    const c = make({ validRange: { start: '2024-02-10', end: '2024-02-20' }, dateDisabled: (d) => d.getDay() === 0 });
    expect(day('2024-02-09').getAttribute('aria-disabled')).toBe('true');
    expect(day('2024-02-20').getAttribute('aria-disabled')).toBe('true');
    expect(day('2024-02-11').getAttribute('aria-disabled')).toBe('true');
    expect(day('2024-02-12').getAttribute('aria-disabled')).toBeNull();
    const seen = record(c, 'dateclick');
    day('2024-02-09').click();
    day('2024-02-12').click();
    expect(seen).toHaveLength(1);
  });

  it('blocks selection over disabled days and navigation outside the range', () => {
    const c = make({ selectable: true, validRange: { start: '2024-02-01', end: '2024-03-01' }, dateDisabled: (d) => d.getDate() === 14 });
    gesture(day('2024-02-12'), day('2024-02-15'));
    expect(c.getSelection()).toBeNull();
    c.next();
    expect(host.querySelector('.war-calendar__title')?.textContent).toMatch(/February/);
    c.goTo(new Date(2023, 5, 1));
    expect(host.querySelector('.war-calendar__title')?.textContent).toMatch(/February/);
  });
});

describe('CALE-A02-F22 drag and drop between days', () => {
  const events = [{ id: 'e1', title: 'Review', start: '2024-02-12T10:00', end: '2024-02-12T11:00' }];

  it('moves an event to the day it is dropped on and can be undone', () => {
    const c = make({ editable: true, events });
    const dropped = vi.fn();
    c.on('eventdrop', dropped);
    const el = host.querySelector<HTMLElement>('[data-event-id="e1"]') as HTMLElement;
    gesture(el, day('2024-02-15'));
    expect(c.getEventById('e1')?.start).toEqual(new Date(2024, 1, 15, 10));
    expect(c.getEventById('e1')?.end).toEqual(new Date(2024, 1, 15, 11));
    expect(dropped).toHaveBeenCalledTimes(1);
    expect(c.undoEdit()).toBe(true);
    expect(c.getEventById('e1')?.start).toEqual(new Date(2024, 1, 12, 10));
  });

  it('does nothing unless editable, and respects per-event flags', () => {
    const c = make({ events });
    const el = host.querySelector<HTMLElement>('[data-event-id="e1"]') as HTMLElement;
    gesture(el, day('2024-02-15'));
    expect(c.getEventById('e1')?.start).toEqual(new Date(2024, 1, 12, 10));
    c.setOptions({ editable: true });
    c.updateEvent('e1', { extendedProps: { editable: false } });
    c.flush();
    gesture(host.querySelector<HTMLElement>('[data-event-id="e1"]') as HTMLElement, day('2024-02-15'));
    expect(c.getEventById('e1')?.start).toEqual(new Date(2024, 1, 12, 10));
  });

  it('cancels with Escape and rejects drops on disabled dates', () => {
    const c = make({ editable: true, events, validRange: { start: '2024-02-01', end: '2024-02-14' } });
    const stop = record(c, 'eventdragstop');
    const rejected = record(c, 'eventrejected');
    const el = host.querySelector<HTMLElement>('[data-event-id="e1"]') as HTMLElement;
    hit = el;
    fire(el, 'pointerdown', { clientX: 0, clientY: 0 });
    hit = day('2024-02-13');
    fire(document, 'pointermove', { clientX: 40, clientY: 0 });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fire(document, 'pointerup');
    expect(stop[0]?.cancelled).toBe(true);
    expect(c.getEventById('e1')?.start).toEqual(new Date(2024, 1, 12, 10));
    gesture(host.querySelector<HTMLElement>('[data-event-id="e1"]') as HTMLElement, day('2024-02-20'));
    expect(rejected[0]?.reason).toBe('disabled-date');
  });
});

describe('CALE-A02-F23 RTL layout', () => {
  it('sets dir and mirrors keyboard navigation', () => {
    const c = make({ direction: 'rtl' });
    expect(host.querySelector('.war-calendar')?.getAttribute('dir')).toBe('rtl');
    const cell = day('2024-02-14');
    cell.focus();
    key(cell, 'ArrowRight');
    expect(document.activeElement).toBe(day('2024-02-13'));
    c.setOptions({ direction: 'ltr' });
    c.flush();
    const next = day('2024-02-14');
    next.focus();
    key(next, 'ArrowRight');
    expect(document.activeElement).toBe(day('2024-02-15'));
  });
});

describe('CALE-A02-F25 responsive compact mode', () => {
  const events = [
    { id: 'a', title: 'A', start: '2024-02-12T10:00' },
    { id: 'b', title: 'B', start: '2024-02-12T12:00' },
  ];

  it('replaces event bars with a count badge', () => {
    make({ compact: true, events });
    const badge = day('2024-02-12').querySelector('.war-calendar__badge');
    expect(badge?.textContent).toBe('2');
    expect(badge?.getAttribute('aria-label')).toBe('2 events');
    expect(day('2024-02-12').querySelector<HTMLElement>('.war-calendar__events')?.style.display).toBe('none');
    expect(host.querySelector('.war-calendar__grid--compact')).not.toBeNull();
  });

  it('stays full size when compact is off', () => {
    make({ compact: false, events });
    expect(host.querySelector('.war-calendar__badge')).toBeNull();
  });
});

describe('CALE-A03-F22 slot selection and keyboard navigation', () => {
  it('selects a time range by dragging inside one column', () => {
    const c = make({ view: 'day', selectable: true });
    const selected = record(c, 'select');
    gesture(slot('2024-02-29', '10:00'), slot('2024-02-29', '11:00'));
    expect(selected[0]?.start).toEqual(new Date(2024, 1, 29, 10, 0));
    expect(selected[0]?.end).toEqual(new Date(2024, 1, 29, 11, 30));
    expect(selected[0]?.allDay).toBe(false);
    expect(slot('2024-02-29', '10:30').dataset.selected).toBe('');
  });

  it('moves a roving cursor and extends with Shift+Arrow, Enter and Escape', () => {
    const c = make({ view: 'week', selectable: true });
    const clicked = vi.fn();
    const selected = vi.fn();
    c.on('dateclick', clicked);
    c.on('select', selected);
    const first = slot('2024-02-29', '14:00');
    first.focus();
    key(first, 'ArrowRight');
    expect(document.activeElement).toBe(slot('2024-03-01', '14:00'));
    expect(slot('2024-03-01', '14:00').tabIndex).toBe(0);
    expect(slot('2024-02-29', '14:00').tabIndex).toBe(-1);
    const cursor = slot('2024-03-01', '14:00');
    key(cursor, 'ArrowDown', { shiftKey: true });
    key(slot('2024-03-01', '14:30'), 'ArrowDown', { shiftKey: true });
    const range = c.getSelection();
    expect(range?.start).toEqual(new Date(2024, 2, 1, 14, 0));
    expect(range?.end).toEqual(new Date(2024, 2, 1, 15, 30));
    key(slot('2024-03-01', '15:00'), 'Escape');
    expect(c.getSelection()).toBeNull();
    key(slot('2024-03-01', '15:00'), 'Enter');
    expect(clicked).toHaveBeenCalledTimes(1);
    expect(selected).toHaveBeenCalled();
  });

  it('has exactly one tab stop in the grid', () => {
    make({ view: 'week' });
    expect(host.querySelectorAll('.war-calendar__slot[tabindex="0"]')).toHaveLength(1);
  });
});

describe('swipe navigation (CALE-A08-F16)', () => {
  const swipe = (root: HTMLElement, dx: number, dy = 0, target: Element = root) => {
    const init = (x: number, y: number, id = 1) => ({ pointerId: id, pointerType: 'touch', clientX: x, clientY: y });
    const ev = (type: string, i: ReturnType<typeof init>) => Object.assign(new Event(type, { bubbles: true }), i);
    target.dispatchEvent(ev('pointerdown', init(200, 100)));
    root.dispatchEvent(ev('pointerup', init(200 + dx, 100 + dy)));
  };
  const make = (o: Record<string, unknown> = {}) => {
    const h = document.createElement('div');
    document.body.append(h);
    const c = new WarCalendar(h, { initialWidth: 800, initialHeight: 600, swipeNavigation: true, swipeThreshold: 60, ...o });
    c.mount();
    return { c, h, root: h.querySelector<HTMLElement>('.war-calendar') as HTMLElement };
  };
  it('navigates on a long horizontal swipe only', () => {
    const { c, h, root } = make();
    swipe(root, -30);
    expect(c.getDate().getMonth()).toBe(1);
    swipe(root, -100, 120);
    expect(c.getDate().getMonth()).toBe(1);
    swipe(root, -100);
    expect(c.getDate().getMonth()).toBe(2);
    swipe(root, 100);
    expect(c.getDate().getMonth()).toBe(1);
    c.destroy();
    h.remove();
  });
  it('reverses in RTL and stays off by default', () => {
    const a = make({ direction: 'rtl' });
    swipe(a.root, -100);
    expect(a.c.getDate().getMonth()).toBe(0);
    a.c.destroy();
    a.h.remove();
    const b = make({ swipeNavigation: false });
    swipe(b.root, -100);
    expect(b.c.getDate().getMonth()).toBe(1);
    b.c.destroy();
    b.h.remove();
  });
});

describe('wheel navigation (CALE-A08-F17)', () => {
  const wheel = (el: Element, deltaY: number, alt = true, deltaX = 0) => {
    const e = new WheelEvent('wheel', { deltaY, deltaX, bubbles: true, cancelable: true });
    Object.defineProperty(e, 'altKey', { value: alt });
    el.dispatchEvent(e);
    return e;
  };
  it('needs the modifier, accumulates deltas and honours the cooldown', () => {
    const c = make({ initialWidth: 800, initialHeight: 600, wheelNavigation: true, wheelThreshold: 60, wheelCooldown: 400 });
    const root = host.querySelector('.war-calendar') as HTMLElement;
    expect(wheel(root, 100, false).defaultPrevented).toBe(false);
    expect(c.getDate().getMonth()).toBe(1);
    wheel(root, 30);
    expect(c.getDate().getMonth()).toBe(1);
    expect(wheel(root, 40).defaultPrevented).toBe(true);
    expect(c.getDate().getMonth()).toBe(2);
    wheel(root, 500);
    expect(c.getDate().getMonth()).toBe(2);
    vi.setSystemTime(Date.now() + 500);
    wheel(root, -100);
    expect(c.getDate().getMonth()).toBe(1);
  });
  it('maps horizontal deltas and is off by default', () => {
    const c = make({ initialWidth: 800, initialHeight: 600, wheelNavigation: true, wheelModifier: 'none' });
    wheel(host.querySelector('.war-calendar') as HTMLElement, 0, false, 100);
    expect(c.getDate().getMonth()).toBe(2);
    c.setOptions({ wheelNavigation: false });
    vi.setSystemTime(Date.now() + 1000);
    wheel(host.querySelector('.war-calendar') as HTMLElement, 0, false, 100);
    expect(c.getDate().getMonth()).toBe(2);
  });
});
