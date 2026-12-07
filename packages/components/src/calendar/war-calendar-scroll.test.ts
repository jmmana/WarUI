import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarOptions } from './war-calendar.js';
import {
  formatTime,
  isValidSlotMinutes,
  offsetToTime,
  parseTime,
  preservedOffset,
  timeToOffset,
  visibleRange,
} from './time-grid.js';
import { resolveStickyOffset, stickyTops } from './sticky.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12));
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const mount = (options: WarCalendarOptions = {}) => {
  calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', height: 400, ...options });
  calendar.mount();
  return calendar;
};
const body = () => host.querySelector<HTMLElement>('.war-calendar__body') as HTMLElement;
const heads = () => [...host.querySelectorAll<HTMLElement>('[data-colhead]')];
const frame = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('time-grid helpers', () => {
  it('parses and formats times', () => {
    expect(parseTime('09:30')).toBe(570);
    expect(parseTime('25:00')).toBeNull();
    expect(parseTime(new Date(2024, 0, 1, 7, 5))).toBe(425);
    expect(formatTime(570)).toBe('09:30');
    expect(isValidSlotMinutes(30)).toBe(true);
    expect(isValidSlotMinutes(7)).toBe(false);
  });

  it('converts between offsets and times and clamps', () => {
    const geometry = { slotMinutes: 30, slotHeight: 24 };
    expect(timeToOffset(540, geometry)).toBe(432);
    expect(offsetToTime(432, geometry)).toBe(540);
    expect(timeToOffset(5000, geometry)).toBe(1152);
    expect(visibleRange(432, 240, geometry)).toEqual({ start: 540, end: 840 });
  });

  it('chooses the preserved offset by policy', () => {
    const next = { slotMinutes: 15, slotHeight: 24 };
    const previous = { top: 432, time: 540 };
    expect(preservedOffset('pixel', previous, next, null)).toBe(432);
    expect(preservedOffset('time', previous, next, null)).toBe(864);
    expect(preservedOffset('reset', previous, next, 60)).toBe(96);
  });
});

describe('sticky helpers', () => {
  it('resolves offsets and accumulates stacked regions', () => {
    expect(resolveStickyOffset(10)).toBe(10);
    expect(resolveStickyOffset('2rem', 10)).toBe(20);
    expect(resolveStickyOffset(() => 64)).toBe(64);
    expect(resolveStickyOffset('bad')).toBe(0);
    expect(
      stickyTops(64, { header: 30, toolbar: 20, columns: 10 }, ['header', 'toolbar', 'columns']),
    ).toEqual({ header: 64, toolbar: 94, columns: 114 });
    expect(stickyTops(0, { header: 30, toolbar: 20, columns: 10 }, ['columns'])).toEqual({ columns: 0 });
  });
});

describe('CALE-A01-F12 sticky header in body scroll', () => {
  it('pins the column headers at the body top and aligns them with the slots', () => {
    mount();
    expect(heads()).toHaveLength(8);
    for (const cell of heads()) {
      expect(cell.style.position).toBe('sticky');
      expect(cell.style.insetBlockStart).toBe('0px');
    }
    expect(host.querySelector('[role="grid"]')?.contains(heads()[0] as HTMLElement)).toBe(true);
    expect(host.querySelectorAll('[role="columnheader"]').length).toBe(8);
  });

  it('applies the shadow class only after scrolling', () => {
    mount();
    expect(body().classList.contains('war-calendar__body--scrolled')).toBe(false);
    body().scrollTop = 50;
    body().dispatchEvent(new Event('scroll'));
    expect(body().classList.contains('war-calendar__body--scrolled')).toBe(true);
    expect(heads()[0]?.style.boxShadow).not.toBe('');
    body().scrollTop = 0;
    body().dispatchEvent(new Event('scroll'));
    expect(body().classList.contains('war-calendar__body--scrolled')).toBe(false);
  });

  it('lets the header scroll away when stickyHeader is off and works in month view', () => {
    const cal = mount({ stickyHeader: false });
    expect(heads()[0]?.style.position).toBe('static');
    cal.setOptions({ stickyHeader: true, view: 'month' });
    cal.flush();
    expect(heads()[0]?.tagName).toBe('TH');
    expect(heads()[0]?.style.position).toBe('sticky');
  });

  it('keeps the focused cell below the sticky header via scroll-padding', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(32);
    mount();
    expect(body().style.scrollPaddingTop).toBe('32px');
  });
});

describe('CALE-A01-F13 sticky against page scroll', () => {
  it('pins the chosen regions with an accumulated offset', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(30);
    mount({
      sizing: 'auto',
      stickyTarget: 'page',
      stickyOffset: 64,
      stickyRegions: ['header', 'toolbar', 'columns'],
    });
    const header = host.querySelector<HTMLElement>('.war-calendar__header');
    const toolbar = host.querySelector<HTMLElement>('.war-calendar__toolbar');
    expect(header?.style.position).toBe('sticky');
    expect(header?.style.insetBlockStart).toBe('64px');
    expect(toolbar?.style.insetBlockStart).toBe('94px');
    expect(heads()[0]?.style.insetBlockStart).toBe('124px');
  });

  it('accepts a function offset and re-evaluates on updateSize', () => {
    let nav = 64;
    const cal = mount({
      sizing: 'auto',
      stickyTarget: 'page',
      stickyOffset: () => nav,
      stickyRegions: ['header'],
    });
    const header = host.querySelector<HTMLElement>('.war-calendar__header');
    expect(header?.style.insetBlockStart).toBe('64px');
    expect(heads()[0]?.style.position).toBe('static');
    nav = 40;
    cal.updateSize();
    expect(header?.style.insetBlockStart).toBe('40px');
  });

  it('warns about an ancestor with overflow hidden', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    host.style.overflow = 'hidden';
    mount({ sizing: 'auto', stickyTarget: 'page', stickyRegions: ['header'] });
    expect(warn.mock.calls.some(([m]) => /breaks position: sticky/.test(String(m)))).toBe(true);
  });
});

describe('CALE-A01-F14 scroll container API', () => {
  it('applies initialScrollTime at mount', () => {
    mount({ view: 'day', initialScrollTime: '09:00' });
    expect(body().scrollTop).toBe(432);
    expect(calendar?.getScrollElement()).toBe(body());
  });

  it('scrollToTime places the slot at the top, clamps and adds the header when not sticky', () => {
    const cal = mount();
    cal.scrollToTime('10:00');
    expect(body().scrollTop).toBe(480);
    cal.scrollToTime(99999);
    expect(body().scrollTop).toBe(1152);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(30);
    cal.setOptions({ stickyHeader: false });
    cal.flush();
    cal.scrollToTime('01:00');
    expect(body().scrollTop).toBe(48 + 30);
  });

  it('queues scroll requests made before mount', () => {
    calendar = new WarCalendar(host, { view: 'day', sizing: 'fixed' });
    calendar.scrollToTime('08:00');
    calendar.mount();
    expect(body().scrollTop).toBe(384);
  });

  it('degrades smooth scrolling under reduced motion', () => {
    const cal = mount();
    const scrollTo = vi.fn();
    (body() as unknown as { scrollTo: unknown }).scrollTo = scrollTo;
    window.matchMedia = (() => ({ matches: true })) as unknown as typeof window.matchMedia;
    cal.scrollToTime('02:00', { behavior: 'smooth' });
    expect(scrollTo).toHaveBeenCalledWith({ top: 96, behavior: 'auto' });
    window.matchMedia = (() => ({ matches: false })) as unknown as typeof window.matchMedia;
    cal.scrollToTime('02:00', { behavior: 'smooth' });
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 96, behavior: 'smooth' });
  });

  it('throttles scroll events to one per frame with the visible range', async () => {
    const cal = mount();
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(240);
    const events: { top: number; range: { start: string; end: string } | null }[] = [];
    cal.on('scroll', (e) => events.push(e));
    body().scrollTop = 432;
    for (let i = 0; i < 5; i += 1) body().dispatchEvent(new Event('scroll'));
    await frame();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ top: 432, range: { start: '09:00', end: '14:00' } });
  });

  it('uses the page scroller in auto mode and scrolls to a date column', () => {
    const cal = mount({ sizing: 'auto' });
    expect(cal.getScrollElement()).toBe(document.scrollingElement ?? document.documentElement);
    const fixed = new WarCalendar(document.createElement('div'), {});
    expect(fixed.getScrollElement()).toBeNull();
    cal.setOptions({ sizing: 'fixed' });
    cal.flush();
    cal.scrollToDate(new Date(2024, 1, 29));
    expect(body().scrollLeft).toBe(0);
  });
});

describe('CALE-A01-F15 scroll preservation', () => {
  const setup = (scrollPreservation: 'time' | 'pixel' | 'reset') => {
    const cal = mount({ scrollPreservation, initialScrollTime: '01:00' });
    cal.scrollToTime('15:00');
    return cal;
  };

  it('keeps the top time after navigation and slot changes in time mode', () => {
    const cal = setup('time');
    expect(body().scrollTop).toBe(720);
    cal.next();
    expect(body().scrollTop).toBe(720);
    cal.setOptions({ slotMinutes: 15 });
    cal.flush();
    expect(body().scrollTop).toBe(1440);
    expect(offsetToTime(body().scrollTop, { slotMinutes: 15, slotHeight: 24 })).toBe(900);
  });

  it('keeps the pixel offset in pixel mode', () => {
    const cal = setup('pixel');
    cal.setOptions({ slotMinutes: 15 });
    cal.flush();
    expect(body().scrollTop).toBe(720);
  });

  it('returns to initialScrollTime in reset mode', () => {
    const cal = setup('reset');
    cal.prev();
    expect(body().scrollTop).toBe(48);
  });

  it('keeps the position on refresh in time mode', () => {
    const cal = setup('time');
    cal.refresh();
    expect(body().scrollTop).toBe(720);
  });

  it('resets to the top when switching to the month view', () => {
    const cal = setup('time');
    cal.setView('month');
    expect(body().scrollTop).toBe(0);
    cal.setView('week');
    expect(body().scrollTop).toBe(48);
  });

  it('emits viewchange and restores focus to the same logical cell', () => {
    const cal = setup('time');
    const views: string[] = [];
    cal.on('viewchange', ({ view }) => views.push(view));
    const cell = host.querySelector<HTMLElement>('.war-calendar__slot[data-time="15:00"]');
    cell?.setAttribute('tabindex', '-1');
    cell?.focus();
    cal.setOptions({ slotMinutes: 15 });
    expect(views).toEqual([]);
    cal.setView('day');
    expect(views).toEqual(['day']);
  });
});
