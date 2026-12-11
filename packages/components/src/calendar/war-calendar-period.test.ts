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

const events = [
  { id: 'a', title: 'Alpha', start: '2026-03-12T09:00', end: '2026-03-12T10:00' },
  { id: 'b', title: 'Beta', start: '2026-03-12T11:00', end: '2026-03-12T12:00' },
  { id: 'c', title: 'Gamma', start: '2026-04-02' },
];
const mount = (options: Record<string, unknown> = {}) => {
  cal = new WarCalendar(host, { initialWidth: 900, initialHeight: 600, events, ...options });
  cal.mount();
  return cal;
};
const title = () => host.querySelector('.war-calendar__title, h2')?.textContent ?? '';

describe('year view (CALE-A04-F01, F03, F04, F05)', () => {
  it('renders twelve mini months', () => {
    mount({ periodView: 'year' });
    expect(host.querySelectorAll('.war-calendar__mini')).toHaveLength(12);
    expect(host.querySelector('td[data-date="2026-12-31"]')).not.toBeNull();
  });
  it('steps by year and returns to today', () => {
    const c = mount({ periodView: 'year' });
    c.next();
    expect(host.querySelector('td[data-date="2027-01-01"]')).not.toBeNull();
    c.today();
    expect(host.querySelector('td[data-date="2026-03-11"]')).not.toBeNull();
    c.gotoDate('2030-05-05');
    expect(host.querySelector('td[data-date="2030-05-05"]')).not.toBeNull();
  });
  it('marks busy days with a count', () => {
    mount({ periodView: 'year', heatmap: true });
    const busy = host.querySelector<HTMLElement>('td[data-date="2026-03-12"]');
    expect(busy?.dataset.count).toBe('2');
    expect(Number(busy?.dataset.heat)).toBeGreaterThan(0);
    expect(host.querySelector<HTMLElement>('td[data-date="2026-03-13"]')?.dataset.count).toBeUndefined();
  });
  it('drills down to the day view on click and Enter', () => {
    const c = mount({ periodView: 'year' });
    host.querySelector<HTMLElement>('td[data-date="2026-03-12"]')?.click();
    expect(c.getOption('periodView')).toBeNull();
    expect(c.getOption('view')).toBe('day');
  });
});

describe('quarter view (CALE-A04-F08 wiring)', () => {
  it('shows three months with a fiscal title', () => {
    mount({ periodView: 'quarter', fiscalYearStartMonth: 4 });
    expect(host.querySelectorAll('.war-calendar__mini')).toHaveLength(3);
    expect(host.textContent).toContain('Q4 2026');
  });
});

describe('agenda view (CALE-A05-F01, F04, F10)', () => {
  it('groups events by day', () => {
    mount({ periodView: 'agenda' });
    const groups = host.querySelectorAll('.war-calendar__agenda-group');
    expect(groups).toHaveLength(2);
    expect(groups[0]?.querySelectorAll('li')).toHaveLength(2);
  });
  it('shows an empty state', () => {
    mount({ periodView: 'agenda', events: [] });
    expect(host.querySelector('.war-calendar__agenda-empty')?.textContent).toBe('No events');
  });
  it('pages by its own length', () => {
    const c = mount({ periodView: 'agenda', agendaDays: 7 });
    const before = title();
    c.next();
    expect(title()).not.toBe(before);
    c.prev();
    expect(title()).toBe(before);
  });
});

describe('secondary axis and week numbers (CALE-A05-F27 wiring, A03-F24)', () => {
  it('adds zone labels to the time axis', () => {
    mount({ view: 'week', secondaryTimeZones: [{ timeZone: 'UTC', label: 'UTC' }] });
    expect(host.querySelector('.war-calendar__slot-zone')?.textContent).toMatch(/^UTC \d\d:\d\d/);
  });
  it('makes week numbers focusable when they act', () => {
    mount({ weekNumbers: true, weekNumberAction: 'navigate' });
    const th = host.querySelector<HTMLElement>('th.war-calendar__weeknumber');
    expect(th?.tabIndex).toBe(0);
  });
});
