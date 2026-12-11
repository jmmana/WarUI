import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';

let host: HTMLElement;
let cal: WarCalendar | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 2, 11, 12));
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  cal?.unmount();
  cal = undefined;
  host.remove();
  vi.useRealTimers();
});

const mount = (options: Record<string, unknown> = {}) => {
  cal = new WarCalendar(host, { initialWidth: 900, initialHeight: 600, ...options });
  cal.mount();
  return cal;
};

describe('sticky headers and time axis (CALE-A03-F20)', () => {
  it('pins the time axis labels horizontally and the day headers vertically', () => {
    mount({ view: 'week', stickyHeader: true });
    const label = host.querySelector<HTMLElement>('.war-calendar__slot-label');
    expect(label?.style.position).toBe('sticky');
    expect(label?.style.getPropertyValue('inset-inline-start')).toBe('0');
    const head = host.querySelector<HTMLElement>('[data-colhead]');
    expect(head?.style.position).toBe('sticky');
  });
  it('lets headers scroll away when stickyHeader is off', () => {
    mount({ view: 'week', stickyHeader: false });
    const head = host.querySelector<HTMLElement>('[data-colhead]');
    expect(head?.style.position).not.toBe('sticky');
  });
});

describe('time zone correctness (CALE-A02-F24)', () => {
  it('places an event by the configured zone, not the browser zone', () => {
    mount({ timeZone: 'UTC', events: [{ id: 'z', title: 'Late', start: '2026-03-10T23:30:00Z', end: '2026-03-11T00:30:00Z' }] });
    const day = host.querySelector('td[data-date="2026-03-10"]');
    expect(day?.textContent).toContain('Late');
  });
  it('keeps a spring-forward day at one calendar day', () => {
    mount({ timeZone: 'UTC', events: [{ id: 'd', title: 'Dst', start: '2026-03-29T01:30:00Z', end: '2026-03-29T02:30:00Z' }] });
    const hits = [...host.querySelectorAll('td[data-date]')].filter((t) => t.textContent?.includes('Dst')).map((t) => (t as HTMLElement).dataset.date);
    expect(hits).toEqual(['2026-03-29']);
    expect(host.querySelector('td[data-date="2026-03-30"]')?.textContent).not.toContain('Dst');
  });
});

describe('large datasets (CALE-A02-F26)', () => {
  it('renders a month with thousands of events in a bounded number of nodes', () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({
      id: `e${i}`,
      title: `Event ${i}`,
      start: `2026-03-${String((i % 28) + 1).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:00:00`,
      end: `2026-03-${String((i % 28) + 1).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:30:00`,
    }));
    vi.useRealTimers();
    const t0 = performance.now();
    mount({ events: many, maxEventsPerDay: 3, now: new Date(2026, 2, 11) });
    const elapsed = performance.now() - t0;
    expect(host.querySelectorAll('[data-event-id]').length).toBeLessThanOrEqual(31 * 4);
    expect(elapsed).toBeLessThan(2000);
  });
});

describe('IANA zone grid (CALE-A03-F23)', () => {
  it('places events on the wall clock of the configured zone', () => {
    mount({ timeZone: 'Asia/Tokyo', events: [{ id: 't', title: 'Tokyo', start: '2026-03-10T23:30:00Z', end: '2026-03-11T00:30:00Z' }] });
    const hits = [...host.querySelectorAll('td[data-date]')].filter((t) => t.textContent?.includes('Tokyo')).map((t) => (t as HTMLElement).dataset.date);
    expect(hits).toEqual(['2026-03-11']);
  });
  it('rejects an unknown zone', () => {
    const c = mount({ timeZone: 'Asia/Tokyo' });
    c.setOptions({ timeZone: 'Mars/Base' });
    expect(c.getOption('timeZone')).toBe('Asia/Tokyo');
  });
  it('measures spring-forward and fall-back days', async () => {
    const { calendarDayHoursInZone } = await import('./timezone-axis.js');
    expect(calendarDayHoursInZone('2026-03-08', 'America/New_York')).toBe(23);
    expect(calendarDayHoursInZone('2026-11-01', 'America/New_York')).toBe(25);
    expect(calendarDayHoursInZone('2026-06-01', 'America/New_York')).toBe(24);
  });
});
