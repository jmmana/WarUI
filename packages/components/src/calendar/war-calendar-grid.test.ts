import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12)); // Thursday
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const make = (options: ConstructorParameters<typeof WarCalendar>[1]): WarCalendar => {
  calendar = new WarCalendar(host, options);
  calendar.mount();
  return calendar;
};
const columns = (): string[] =>
  [...host.querySelectorAll<HTMLElement>('[role="columnheader"][data-date]')].map((c) => c.dataset.date as string);
const slotTimes = (): string[] =>
  [...host.querySelectorAll<HTMLElement>('.war-calendar__slot-row')].map((r) => r.dataset.time as string);

describe('CALE-A03-F02 day view and N-day span', () => {
  it('renders dayCount columns and navigates by the span', () => {
    const c = make({ view: 'week', dayCount: 3 });
    expect(columns()).toEqual(['2024-02-29', '2024-03-01', '2024-03-02']);
    c.next();
    expect(columns()).toEqual(['2024-03-03', '2024-03-04', '2024-03-05']);
    c.prev();
    expect(columns()[0]).toBe('2024-02-29');
  });

  it('honours dateIncrement and renders a single column for the day view', () => {
    const c = make({ view: 'week', dayCount: 5, dateIncrement: 1 });
    expect(columns()).toHaveLength(5);
    c.next();
    expect(columns()[0]).toBe('2024-03-01');
    c.setOptions({ view: 'day' });
    c.flush();
    expect(columns()).toHaveLength(1);
  });

  it('keeps a calendar week by default', () => {
    make({ view: 'week' });
    expect(columns()).toHaveLength(7);
    expect(columns()[0]).toBe('2024-02-25');
  });

  it('rejects an invalid dayCount', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    make({ view: 'week', dayCount: 30 });
    expect(warn).toHaveBeenCalled();
    expect(columns()).toHaveLength(7);
  });
});

describe('CALE-A03-F04 slot label interval and format', () => {
  const labels = (): string[] =>
    [...host.querySelectorAll<HTMLElement>('.war-calendar__slot-label')].map((l) => l.textContent ?? '');

  it('labels only multiples of the interval', () => {
    make({ view: 'day', slotMinutes: 15, slotLabelInterval: 60, slotLabelFormat: '24h' });
    const filled = labels().filter(Boolean);
    expect(filled).toHaveLength(24);
    expect(filled[1]).toBe('01:00');
    expect(host.querySelectorAll('.war-calendar__slot--minor').length).toBeGreaterThan(0);
  });

  it('supports custom formats and live changes', () => {
    const c = make({ view: 'day', slotMinutes: 30, slotLabelInterval: 120, slotLabelFormat: (m) => `m${m}` });
    expect(labels().filter(Boolean)).toHaveLength(12);
    expect(labels()[0]).toBe('m0');
    c.setOptions({ slotLabelInterval: 30, slotLabelFormat: '24h' });
    c.flush();
    expect(labels()[1]).toBe('00:30');
  });

  it('forces a 12 or 24 hour clock with hour12', () => {
    make({ view: 'day', hour12: true, slotLabelFormat: 'hour' });
    expect(host.querySelector('.war-calendar__slot-label')?.textContent).toMatch(/12\s?AM/i);
  });
});

describe('CALE-A03-F05 min and max visible time', () => {
  it('limits the slot rows to the window', () => {
    make({ view: 'day', slotMinTime: '07:00', slotMaxTime: '19:00' });
    const times = slotTimes();
    expect(times[0]).toBe('07:00');
    expect(times[times.length - 1]).toBe('18:30');
  });

  it('clips events at the window edge and hides outside ones', () => {
    make({
      view: 'day',
      slotMinTime: '08:00',
      slotMaxTime: '12:00',
      events: [
        { id: 'a', title: 'Early', start: '2024-02-29T06:00', end: '2024-02-29T09:00' },
        { id: 'b', title: 'Late', start: '2024-02-29T14:00', end: '2024-02-29T15:00' },
      ],
    });
    const a = host.querySelector<HTMLElement>('[data-event-id="a"]');
    expect(a?.classList.contains('war-calendar__event--continues-before')).toBe(true);
    expect(host.querySelector('[data-event-id="b"]')).toBeNull();
  });

  it('falls back to the full day for an empty window', () => {
    make({ view: 'day', slotMinTime: '10:00', slotMaxTime: '10:00' });
    expect(slotTimes()).toHaveLength(48);
  });
});

describe('CALE-A03-F11 and F12 business hours', () => {
  const shaded = (date: string): string[] =>
    [...host.querySelectorAll<HTMLElement>(`.war-calendar__slot[data-date="${date}"][data-nonbusiness]`)].map((s) => s.dataset.time as string);

  it('shades the complement of the default Monday to Friday hours', () => {
    make({ view: 'week', businessHours: true });
    const thursday = shaded('2024-02-29');
    expect(thursday).toHaveLength(48 - 16);
    expect(thursday).not.toContain('09:00');
    expect(thursday).toContain('08:30');
    expect(shaded('2024-02-25')).toHaveLength(48);
  });

  it('supports per weekday ranges and a custom class', () => {
    make({ view: 'week', businessHours: { daysOfWeek: [6], startTime: '10:00', endTime: '14:00' }, nonBusinessClassName: 'closed' });
    expect(shaded('2024-03-02')).toHaveLength(48 - 8);
    expect(host.querySelector('.war-calendar__slot.closed')).not.toBeNull();
  });

  it('supports split shifts and date overrides', () => {
    make({
      view: 'week',
      businessHours: [
        { startTime: '08:00', endTime: '12:00', daysOfWeek: [4] },
        { startTime: '14:00', endTime: '18:00', daysOfWeek: [4] },
      ],
      businessHoursOverrides: [
        { date: '2024-03-01', ranges: 'closed' },
        { date: '2024-02-28', ranges: [{ startTime: '08:00', endTime: '21:00' }] },
      ],
    });
    expect(shaded('2024-02-29')).toContain('13:00');
    expect(shaded('2024-02-29')).not.toContain('10:00');
    expect(shaded('2024-03-01')).toHaveLength(48);
    expect(shaded('2024-02-28')).toHaveLength(48 - 26);
  });
});

describe('CALE-A03-F19 hidden days and header formatting', () => {
  it('removes hidden weekdays and the weekends', () => {
    make({ view: 'week', weekendsVisible: false });
    expect(columns()).toEqual(['2024-02-26', '2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01']);
    expect(host.querySelector('[data-date="2024-02-25"]')).toBeNull();
  });

  it('hides arbitrary days and formats headers', () => {
    make({ view: 'week', hiddenDays: [1], dayHeaderFormat: (d) => `D${d.getDate()}` });
    expect(columns()).toHaveLength(6);
    expect(host.querySelector('[role="columnheader"][data-date="2024-02-29"]')?.textContent).toBe('D29');
  });

  it('turns headers into links to the day view', () => {
    const c = make({ view: 'week', navLinks: true });
    host.querySelector<HTMLElement>('[data-nav-date="2024-02-27"]')?.click();
    c.flush();
    expect(columns()).toEqual(['2024-02-27']);
    expect(c.getOption('view')).toBe('day');
  });
});

describe('CALE-A03-F21 minimum column width', () => {
  it('sets a minimum grid width only when dayMinWidth is set', () => {
    make({ view: 'week', dayCount: 14, dayMinWidth: 120 });
    const grid = host.querySelector<HTMLElement>('.war-calendar__timegrid');
    expect(grid?.style.minInlineSize).toBe('calc(4rem + 1680px)');
    expect(grid?.style.gridTemplateColumns).toContain('minmax(120px,1fr)');
  });

  it('lets columns shrink at 0', () => {
    make({ view: 'week', dayMinWidth: 0 });
    expect(host.querySelector<HTMLElement>('.war-calendar__timegrid')?.style.minInlineSize).toBe('');
  });
});

describe('CALE-A03-F25 slot and axis hooks', () => {
  it('renders lane content, classes and label content', () => {
    make({
      view: 'day',
      slotLaneContent: ({ time }) => (time === '09:00' ? 'cap 3' : null),
      slotLaneClassNames: ({ time }) => (time === '12:00' ? 'lunch' : null),
      slotLabelContent: ({ minutes }) => (minutes === 720 ? 'Lunch' : null),
    });
    expect(host.querySelector('.war-calendar__slot[data-time="09:00"]')?.textContent).toBe('cap 3');
    expect(host.querySelector('.war-calendar__slot[data-time="12:00"]')?.classList.contains('lunch')).toBe(true);
    expect(host.querySelector('.war-calendar__slot-row[data-time="12:00"] .war-calendar__slot-label')?.textContent).toBe('Lunch');
  });

  it('pairs mount and unmount hooks and reports the business state', () => {
    const mounted: string[] = [];
    const unmounted: string[] = [];
    const c = make({
      view: 'day',
      businessHours: true,
      slotLaneDidMount: (ctx) => mounted.push(ctx.time),
      slotLaneWillUnmount: (ctx) => unmounted.push(ctx.time),
    });
    expect(mounted).toHaveLength(48);
    c.next();
    expect(unmounted).toHaveLength(48);
    expect(mounted).toHaveLength(96);
    c.unmount();
    expect(unmounted).toHaveLength(96);
  });

  it('fills the now indicator with custom content', () => {
    make({ view: 'day', nowIndicator: true, nowIndicatorContent: () => 'NOW' });
    expect(host.querySelector('.war-calendar__now')?.textContent).toBe('NOW');
  });
});
