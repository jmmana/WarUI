import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import {
  WarCalendarScroll,
  type WarCalendarScrollOptions,
} from './war-calendar-scroll.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let scroller: WarCalendarScroll | undefined;
let frames: FrameRequestCallback[] = [];
const geom = { scrollHeight: 2304, clientHeight: 400, scrollWidth: 0, clientWidth: 0 };

const runFrames = (): void => {
  const queued = frames;
  frames = [];
  for (const callback of queued) callback(0);
};

function measure(body: HTMLElement): void {
  for (const key of ['scrollHeight', 'clientHeight', 'scrollWidth', 'clientWidth'] as const) {
    Object.defineProperty(body, key, { configurable: true, get: () => geom[key] });
  }
}

function create(options: WarCalendarScrollOptions = {}): HTMLElement {
  calendar = new WarCalendar(host);
  calendar.mount();
  const body = calendar.getRegionElement('body') as HTMLElement;
  measure(body);
  scroller = new WarCalendarScroll(calendar, options);
  return body;
}

beforeEach(() => {
  frames = [];
  geom.scrollHeight = 2304;
  geom.clientHeight = 400;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    frames[id - 1] = () => {};
  });
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  scroller?.detach();
  scroller = undefined;
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('CALE-A01-F14 scroll container API', () => {
  it('applies initialScrollTime on attach before any frame runs', () => {
    const body = create({ initialScrollTime: '09:00' });
    expect(scroller?.attach()).toBe(true);
    expect(body.scrollTop).toBe(864);
    expect(frames).toHaveLength(0);
  });

  it('places the slot top below the sticky height', () => {
    const body = create({ stickyHeight: 40 });
    scroller?.attach();
    scroller?.scrollToTime('09:00');
    expect(body.scrollTop).toBe(824);
  });

  it('clamps times and positions to the nearest edge', () => {
    const body = create();
    scroller?.attach();
    scroller?.scrollToTime('23:59');
    expect(body.scrollTop).toBe(1904);
    scroller?.scrollToTime(-60);
    expect(body.scrollTop).toBe(0);
    scroller?.scrollTo({ top: 99999 });
    expect(body.scrollTop).toBe(1904);
    expect(() => scroller?.scrollToTime('30:00')).toThrow(RangeError);
  });

  it('queues requests made before mount and applies the latest on attach', () => {
    calendar = new WarCalendar(host);
    scroller = new WarCalendarScroll(calendar);
    expect(scroller.scrollToTime('08:00')).toBe(false);
    expect(scroller.scrollToTime('15:00')).toBe(false);
    expect(scroller.attach()).toBe(false);
    calendar.mount();
    const body = calendar.getRegionElement('body') as HTMLElement;
    measure(body);
    expect(scroller.attach()).toBe(true);
    expect(body.scrollTop).toBe(1440);
  });

  it('throttles scroll events to one per frame with the visible time range', () => {
    const body = create();
    scroller?.attach();
    const events: unknown[] = [];
    scroller?.on('scroll', (detail) => events.push(detail));
    body.scrollTop = 864;
    for (let i = 0; i < 3; i += 1) body.dispatchEvent(new Event('scroll'));
    expect(events).toHaveLength(0);
    runFrames();
    expect(events).toEqual([
      { top: 864, left: 0, visibleTimeRange: { start: '09:00', end: '13:10' } },
    ]);
  });

  it('degrades smooth to auto under prefers-reduced-motion', () => {
    let reduced = true;
    vi.stubGlobal('matchMedia', (media: string) => ({ matches: reduced, media }));
    const body = create();
    const scrollTo = vi.fn();
    Object.assign(body, { scrollTo });
    scroller?.attach();
    scroller?.scrollToTime('10:00', { behavior: 'smooth' });
    expect(scrollTo).not.toHaveBeenCalled();
    expect(body.scrollTop).toBe(960);
    reduced = false;
    scroller?.scrollToTime('10:00', { behavior: 'smooth' });
    expect(scrollTo).toHaveBeenCalledWith({ top: 960, left: 0, behavior: 'smooth' });
  });

  it('uses the page scroller in auto-height mode', () => {
    create({ autoHeight: true });
    expect(scroller?.getScrollElement()).toBe(
      document.scrollingElement ?? document.documentElement,
    );
  });

  it('scrolls to a date element below the sticky height', () => {
    const body = create({ stickyHeight: 20 });
    const cell = document.createElement('div');
    cell.dataset.date = '2024-02-29';
    body.append(cell);
    body.getBoundingClientRect = () => ({ top: 100, left: 0 }) as DOMRect;
    cell.getBoundingClientRect = () => ({ top: 300, left: 0 }) as DOMRect;
    scroller?.attach();
    expect(scroller?.scrollToDate(new Date(2024, 1, 29))).toBe(true);
    expect(body.scrollTop).toBe(180);
    expect(scroller?.scrollToDate('2030-01-01')).toBe(false);
  });

  it('never moves focus', () => {
    const body = create();
    const button = document.createElement('button');
    body.append(button);
    button.focus();
    scroller?.attach();
    scroller?.scrollToTime('12:00');
    expect(document.activeElement).toBe(button);
  });
});

describe('CALE-A01-F15 scroll position preservation', () => {
  const slotChange = (): void => {
    geom.scrollHeight = 4608;
    scroller?.setOptions({ slotDuration: 15 });
  };

  it("'time' keeps the top time when the slot duration changes", () => {
    const body = create({ initialScrollTime: '09:00', scrollPreservation: 'time' });
    scroller?.attach();
    scroller?.scrollToTime('15:00');
    expect(body.scrollTop).toBe(1440);
    scroller?.update(slotChange, { reason: 'options' });
    expect(body.scrollTop).toBe(2880);
  });

  it("'pixel' keeps the offset even when the time shifts", () => {
    const body = create({ scrollPreservation: 'pixel' });
    scroller?.attach();
    scroller?.scrollTo({ top: 1440 });
    scroller?.update(slotChange, { reason: 'options' });
    expect(body.scrollTop).toBe(1440);
  });

  it("'reset' returns to initialScrollTime", () => {
    const body = create({ initialScrollTime: '09:00', scrollPreservation: 'reset' });
    scroller?.attach();
    scroller?.scrollToTime('15:00');
    scroller?.update(() => {}, { reason: 'navigate' });
    expect(body.scrollTop).toBe(864);
  });

  it('data refreshes keep the position in every mode except reset', () => {
    const body = create({ initialScrollTime: '09:00', scrollPreservation: 'time' });
    scroller?.attach();
    scroller?.scrollToTime('15:00');
    scroller?.update(
      () => {
        body.scrollTop = 0;
      },
      { reason: 'data' },
    );
    expect(body.scrollTop).toBe(1440);
    scroller?.setOptions({ scrollPreservation: 'reset' });
    scroller?.update(() => {}, { reason: 'data' });
    expect(body.scrollTop).toBe(864);
  });

  it('clamps when the target time no longer exists', () => {
    const body = create({ scrollPreservation: 'time' });
    scroller?.attach();
    scroller?.scrollToTime('15:00');
    scroller?.update(
      () => {
        geom.scrollHeight = 1552;
        scroller?.setOptions({ slotMaxTime: '12:00' });
      },
      { reason: 'options' },
    );
    expect(body.scrollTop).toBe(1152);
  });

  it('applies the cross-view policy table and emits viewchange', () => {
    const body = create({ initialScrollTime: '09:00', view: 'week' });
    scroller?.attach();
    const events: unknown[] = [];
    scroller?.on('viewchange', (detail) => events.push(detail));
    scroller?.scrollToTime('15:00');
    scroller?.update(() => {}, { view: 'day' });
    expect(body.scrollTop).toBe(1440);
    scroller?.update(() => {}, { view: 'month' });
    expect(body.scrollTop).toBe(0);
    scroller?.update(() => {}, { view: 'week' });
    expect(body.scrollTop).toBe(864);
    expect(events).toEqual([
      { from: 'week', to: 'day', policy: 'time', top: 1440, left: 0 },
      { from: 'day', to: 'month', policy: 'top', top: 0, left: 0 },
      { from: 'month', to: 'week', policy: 'reset', top: 864, left: 0 },
    ]);
  });

  it('restores the position synchronously without waiting for a frame', () => {
    const body = create({ scrollPreservation: 'time' });
    scroller?.attach();
    scroller?.scrollToTime('15:00');
    scroller?.update(
      () => {
        body.scrollTop = 0;
      },
      { reason: 'navigate' },
    );
    expect(body.scrollTop).toBe(1440);
    expect(frames).toHaveLength(0);
  });

  it('restores focus to the same logical cell after a re-render', () => {
    const body = create();
    const make = (): HTMLElement => {
      const row = document.createElement('div');
      row.tabIndex = -1;
      row.dataset.cell = '15:00';
      return row;
    };
    const first = make();
    body.append(first);
    scroller?.attach();
    first.focus();
    expect(document.activeElement).toBe(first);
    const replacement = make();
    scroller?.update(() => body.replaceChildren(replacement));
    expect(document.activeElement).toBe(replacement);
  });
});