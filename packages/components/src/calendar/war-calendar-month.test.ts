import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';

let host: HTMLElement;
let cal: WarCalendar | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 1, 11, 12));
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  cal?.unmount();
  cal = undefined;
  host.remove();
  vi.useRealTimers();
});

const mount = (options = {}) => {
  cal = new WarCalendar(host, {
    initialWidth: 700,
    initialHeight: 500,
    ...options,
  });
  cal.mount();
  return cal;
};
const heads = () =>
  [...host.querySelectorAll('thead th')].map((th) => th.textContent);
const cells = () => host.querySelectorAll('td.war-cal-day');

describe('CALE-A02 month grid', () => {
  it('A02-F01 renders a labelled grid of 7 columns and the date range event', () => {
    const calendar = new WarCalendar(host);
    const sets: { start: Date; end: Date }[] = [];
    calendar.on('datesset', (e) => sets.push(e));
    cal = calendar;
    calendar.mount();
    const grid = host.querySelector('table');
    expect(grid?.getAttribute('role')).toBe('grid');
    expect(host.querySelectorAll('thead th')).toHaveLength(7);
    expect(grid?.getAttribute('aria-colcount')).toBe('7');
    expect(sets).toHaveLength(1);
    expect(calendar.getDate().getMonth()).toBe(1);
    const c = cells()[0] as HTMLElement;
    expect(c.getAttribute('aria-label')).toMatch(/\d{4}/);
  });

  it('A02-F02 firstDay rotates the headers and locale re-renders', () => {
    const calendar = mount({ firstDay: 1, locale: 'en-US' });
    expect(heads()[0]).toBe('Mon');
    calendar.setOptions({ firstDay: 9 });
    calendar.flush();
    expect(heads()[0]).toBe('Sat');
    calendar.setOptions({ firstDay: 1, locale: 'de-DE' });
    calendar.flush();
    expect(heads()[0]).toBe('Mo');
  });

  it('A02-F03 fixed and dynamic week counts', () => {
    const calendar = mount({ weeksMode: 'dynamic', firstDay: 0 });
    expect(host.querySelectorAll('tbody tr')).toHaveLength(4);
    calendar.setOptions({ weeksMode: 'fixed' });
    calendar.flush();
    expect(host.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(host.querySelector('table')?.getAttribute('aria-rowcount')).toBe(
      '7',
    );
  });

  it('A02-F04 adjacent days can be dimmed or hidden', () => {
    const calendar = mount({ weeksMode: 'fixed' });
    const other = host.querySelectorAll('.war-cal-day--other-month');
    expect(other.length).toBeGreaterThan(0);
    expect(other[0]?.textContent).not.toBe('');
    calendar.setOptions({ showAdjacentDays: false });
    calendar.flush();
    const hidden = host.querySelectorAll('.war-cal-day--other-month');
    expect(hidden.length).toBe(other.length);
    for (const cell of hidden) {
      expect(cell.textContent).toBe('');
      expect(cell.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('A02-F06 marks today, weekends and past days', () => {
    mount({ highlightPast: true, weekendDays: [5, 6] });
    expect(host.querySelectorAll('.war-cal-day--today')).toHaveLength(1);
    expect(
      host.querySelector('.war-cal-day--today')?.getAttribute('aria-current'),
    ).toBe('date');
    const fri = host.querySelector('[data-date="2026-02-13"]');
    expect(fri?.classList.contains('war-cal-day--weekend')).toBe(true);
    expect(
      host
        .querySelector('[data-date="2026-02-15"]')
        ?.classList.contains('war-cal-day--weekend'),
    ).toBe(false);
    expect(
      host
        .querySelector('[data-date="2026-02-10"]')
        ?.classList.contains('war-cal-day--past'),
    ).toBe(true);
    expect(
      host
        .querySelector('[data-date="2026-02-12"]')
        ?.classList.contains('war-cal-day--past'),
    ).toBe(false);
  });

  it('A02-F06 accepts now as a function', () => {
    mount({ now: () => new Date(2026, 1, 20) });
    expect(
      host.querySelector('.war-cal-day--today')?.getAttribute('data-date'),
    ).toBe('2026-02-20');
  });

  it('A02-F07 navigates by month with datesset once per navigation', () => {
    const calendar = mount();
    let count = 0;
    calendar.on('datesset', () => (count += 1));
    calendar.gotoDate(new Date(2026, 0, 31));
    calendar.next();
    expect(calendar.getDate().getMonth()).toBe(1);
    expect(calendar.getDate().getDate()).toBe(28);
    calendar.gotoDate('2025-12-25');
    calendar.incrementDate({ months: 1 });
    expect(calendar.getDate().getMonth()).toBe(0);
    calendar.today();
    expect(calendar.getDate().getMonth()).toBe(1);
    expect(count).toBeGreaterThanOrEqual(3);
    const before = count;
    calendar.gotoDate('2026-02-01');
    expect(count).toBe(before);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar.gotoDate('garbage');
    expect(calendar.getDate().getMonth()).toBe(1);
  });

  it('A02-F08 shows ISO week numbers with a prefix', () => {
    mount({ weekNumbers: true, firstDay: 1, weekNumberFormat: 'KW ' });
    const rows = [...host.querySelectorAll('tbody th[scope="row"]')];
    expect(rows.length).toBeGreaterThanOrEqual(4);
    expect(rows[0]?.textContent).toBe('KW 5');
    expect(rows[0]?.getAttribute('aria-label')).toBe('Week 5');
    expect(host.querySelector('table')?.getAttribute('aria-colcount')).toBe(
      '8',
    );
  });

  it('A02-F18 emits dateclick for clicks and Enter', () => {
    const calendar = mount();
    const clicks: string[] = [];
    calendar.on('dateclick', (e) => clicks.push(e.iso));
    (host.querySelector('[data-date="2026-02-10"]') as HTMLElement).click();
    (
      host.querySelector('[data-date="2026-02-11"]') as HTMLElement
    ).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(clicks).toEqual(['2026-02-10', '2026-02-11']);
  });

  it('A02-F19 roves one tabindex and navigates across months', () => {
    const calendar = mount();
    expect(host.querySelectorAll('td[tabindex="0"]')).toHaveLength(1);
    const focused: string[] = [];
    calendar.on('datefocus', (e) => focused.push(e.iso));
    const today = host.querySelector('[data-date="2026-02-11"]') as HTMLElement;
    today.focus();
    today.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'End',
        ctrlKey: true,
        bubbles: true,
      }),
    );
    expect(document.activeElement?.getAttribute('data-date')).toBe(
      '2026-02-28',
    );
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(document.activeElement?.getAttribute('data-date')).toBe(
      '2026-03-01',
    );
    expect(calendar.getDate().getMonth()).toBe(2);
    expect(host.querySelectorAll('td[tabindex="0"]')).toHaveLength(1);
    expect(focused.length).toBeGreaterThanOrEqual(2);
    calendar.focusDate(new Date(2026, 4, 5));
    expect(document.activeElement?.getAttribute('data-date')).toBe(
      '2026-05-05',
    );
  });

  it('A02-F19 ignores keys when keyboardNavigation is off', () => {
    mount({ keyboardNavigation: false });
    const c = host.querySelector('[data-date="2026-02-11"]') as HTMLElement;
    c.focus();
    c.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(document.activeElement).toBe(c);
  });

  it('A02-F20 hides weekdays and rejects hiding all seven', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const calendar = mount({ hiddenDays: [0, 6] });
    expect(heads()).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    expect(host.querySelector('table')?.getAttribute('aria-colcount')).toBe(
      '5',
    );
    calendar.setOptions({ hiddenDays: [0, 1, 2, 3, 4, 5, 6] });
    calendar.flush();
    expect(warn).toHaveBeenCalled();
    expect(heads()).toHaveLength(5);
    calendar.setOptions({ hiddenDays: [], weekendsVisible: false });
    calendar.flush();
    expect(heads()).toHaveLength(5);
  });
});
