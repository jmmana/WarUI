import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';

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
  vi.useRealTimers();
});

const make = (options: ConstructorParameters<typeof WarCalendar>[1] = {}): WarCalendar => {
  calendar = new WarCalendar(host, options);
  calendar.mount();
  return calendar;
};
const day = (iso: string): HTMLElement => host.querySelector(`td.war-calendar__day[data-date="${iso}"]`) as HTMLElement;
const press = (el: HTMLElement, key: string, init: KeyboardEventInit = {}): void => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
};

describe('CALE-A17-F01 grid semantics', () => {
  it('exposes the month as a grid of rows, column headers and cells', () => {
    make();
    const table = host.querySelector('table');
    expect(table?.getAttribute('role')).toBe('grid');
    expect(table?.querySelectorAll('tr[role="row"]').length).toBeGreaterThanOrEqual(5);
    expect(table?.querySelectorAll('th[role="columnheader"]')).toHaveLength(7);
    expect(table?.querySelectorAll('td[role="gridcell"]').length).toBeGreaterThanOrEqual(28);
  });

  it('uses the grid role for the time grid too', () => {
    make({ view: 'week' });
    expect(host.querySelector('.war-calendar__timegrid')?.getAttribute('role')).toBe('grid');
  });
});

describe('CALE-A17-F02 descriptive names', () => {
  it('names a day cell with its date, event count and today', () => {
    make({ events: [{ id: 'a', title: 'A', start: '2024-02-29T09:00' }, { id: 'b', title: 'B', start: '2024-02-29T10:00' }] });
    const label = day('2024-02-29').getAttribute('aria-label') ?? '';
    expect(label).toContain('Thursday, February 29, 2024');
    expect(label).toContain('2 events');
    expect(label).toContain('today');
    expect(day('2024-02-10').getAttribute('aria-label')).toBe('Saturday, February 10, 2024');
  });

  it('flags disabled dates and names time slots', () => {
    make({ validRange: { start: '2024-02-10' } });
    expect(day('2024-02-05').getAttribute('aria-label')).toContain('unavailable');
    calendar?.unmount();
    make({ view: 'day', businessHours: true });
    expect(host.querySelector('.war-calendar__slot[data-time="08:00"]')?.getAttribute('aria-label')).toBe('Thursday, February 29, 2024, 08:00, outside business hours');
  });
});

describe('CALE-A17-F03 roving tabindex', () => {
  it('has a single tab stop that follows focus', () => {
    make();
    const stops = (): HTMLElement[] => [...host.querySelectorAll<HTMLElement>('td[tabindex="0"]')];
    expect(stops()).toHaveLength(1);
    expect(stops()[0]?.dataset.date).toBe('2024-02-29');
    day('2024-02-20').focus();
    expect(stops()).toHaveLength(1);
    expect(stops()[0]?.dataset.date).toBe('2024-02-20');
  });

  it('removes the tab stops when keyboard navigation is off', () => {
    make({ keyboardNavigation: false });
    expect(host.querySelector('td[tabindex]')).toBeNull();
  });
});

describe('CALE-A17-F04 month keyboard map', () => {
  it('moves by day, week, week edges and month', () => {
    make();
    let cell = day('2024-02-14');
    cell.focus();
    const go = (key: string, init: KeyboardEventInit = {}): string => {
      press(document.activeElement as HTMLElement, key, init);
      cell = document.activeElement as HTMLElement;
      return cell.dataset.date ?? '';
    };
    expect(go('ArrowRight')).toBe('2024-02-15');
    expect(go('ArrowDown')).toBe('2024-02-22');
    expect(go('ArrowLeft')).toBe('2024-02-21');
    expect(go('ArrowUp')).toBe('2024-02-14');
    expect(go('Home')).toBe('2024-02-11');
    expect(go('End')).toBe('2024-02-17');
  });

  it('crosses into the next and previous month', () => {
    make();
    day('2024-02-29').focus();
    press(day('2024-02-29'), 'PageDown');
    expect(host.querySelector('.war-calendar__title')?.textContent).toMatch(/March/);
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2024-03-29');
    press(document.activeElement as HTMLElement, 'PageUp', { shiftKey: true });
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2023-03-29');
  });

  it('scrolls the view when an arrow leaves the visible grid', () => {
    make();
    const last = [...host.querySelectorAll<HTMLElement>('td[data-date]')].pop() as HTMLElement;
    last.focus();
    press(last, 'ArrowDown');
    expect((document.activeElement as HTMLElement).dataset.date).toBeDefined();
  });
});

describe('CALE-A17-F05 time-slot navigation', () => {
  it('moves by slot and column and stays inside the window', () => {
    make({ view: 'week', slotMinTime: '08:00', slotMaxTime: '10:00' });
    const slot = (d: string, t: string): HTMLElement => host.querySelector(`.war-calendar__slot[data-date="${d}"][data-time="${t}"]`) as HTMLElement;
    slot('2024-02-29', '08:00').focus();
    press(slot('2024-02-29', '08:00'), 'ArrowUp');
    expect(document.activeElement).toBe(slot('2024-02-29', '08:00'));
    press(document.activeElement as HTMLElement, 'ArrowDown');
    expect((document.activeElement as HTMLElement).dataset.time).toBe('08:30');
    press(document.activeElement as HTMLElement, 'End');
    expect((document.activeElement as HTMLElement).dataset.time).toBe('09:30');
    press(document.activeElement as HTMLElement, 'ArrowLeft');
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2024-02-28');
    press(document.activeElement as HTMLElement, 'Home');
    expect((document.activeElement as HTMLElement).dataset.time).toBe('08:00');
  });
});

describe('CALE-A17-F09 live announcements', () => {
  it('announces the new period when the view changes', () => {
    const c = make();
    c.next();
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toMatch(/March 2024/);
    c.setView('week');
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toMatch(/Mar/);
  });
});

describe('CALE-A19 theming hooks', () => {
  it('F01 and F05 apply tokens and switch themes at runtime', () => {
    const c = make({ tokens: { 'header-bg': 'var(--war-cal-test-bg)' }, theme: 'dark' });
    const root = host.querySelector<HTMLElement>('.war-calendar') as HTMLElement;
    expect(root.style.getPropertyValue('--war-cal-header-bg')).toBe('var(--war-cal-test-bg)');
    expect(root.dataset.theme).toBe('dark');
    expect(root.style.getPropertyValue('color-scheme')).toBe('dark');
    c.setOptions({ theme: 'light', tokens: { radius: '8px' } });
    c.flush();
    expect(root.dataset.theme).toBe('light');
    expect(root.style.getPropertyValue('--war-cal-header-bg')).toBe('var(--war-cal-test-bg)');
    expect(root.style.getPropertyValue('--war-cal-radius')).toBe('8px');
  });

  it('F03 follows the system scheme in auto mode', () => {
    make();
    expect(host.querySelector<HTMLElement>('.war-calendar')?.style.getPropertyValue('color-scheme')).toBe('light dark');
  });

  it('F12 exposes state attributes for styling', () => {
    make({ events: [{ id: 'a', title: 'A', start: '2024-02-29T09:00' }] });
    expect(day('2024-02-29').hasAttribute('data-today')).toBe(true);
    expect(day('2024-02-29').hasAttribute('data-has-events')).toBe(true);
    expect(day('2024-02-24').hasAttribute('data-weekend')).toBe(true);
    expect(day('2024-02-26').hasAttribute('data-weekend')).toBe(false);
    expect(host.querySelector('td.war-calendar__day--outside')?.hasAttribute('data-outside')).toBe(true);
  });

  it('F14 styles single events with classes and style hooks', () => {
    make({
      events: [{ id: 'a', title: 'A', start: '2024-02-29T09:00', extendedProps: { urgent: true } }],
      eventClassNames: (e) => (e.extendedProps.urgent ? ['urgent'] : null),
      eventStyle: (e) => (e.extendedProps.urgent ? { opacity: '0.5' } : null),
    });
    const el = host.querySelector<HTMLElement>('[data-event-id="a"]');
    expect(el?.classList.contains('urgent')).toBe(true);
    expect(el?.style.opacity).toBe('0.5');
  });
});
