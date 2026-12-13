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
  cal = new WarCalendar(host, { initialWidth: 700, initialHeight: 500, ...options });
  cal.mount();
  return cal;
};
const adjacent = () => host.querySelector<HTMLElement>('td[data-date="2026-04-02"]') as HTMLElement;
const title = () => host.querySelector('table')?.getAttribute('aria-label');

describe('adjacentDayClickAction (CALE-A02-F05)', () => {
  it('navigates to the clicked month', () => {
    mount({ adjacentDayClickAction: 'navigate' });
    adjacent().click();
    expect(cal?.getDate().getMonth()).toBe(3);
  });
  it('selects without navigating', () => {
    const c = mount({ adjacentDayClickAction: 'select' });
    const seen = vi.fn();
    c.on('select', seen);
    adjacent().click();
    expect(seen).toHaveBeenCalledTimes(1);
    expect(c.getDate().getMonth()).toBe(2);
  });
  it('does nothing but dateclick by default and reports adjacent', () => {
    const c = mount();
    const click = vi.fn();
    c.on('dateclick', click);
    adjacent().click();
    expect(click.mock.calls[0]?.[0]).toMatchObject({ iso: '2026-04-02', adjacent: true });
    expect(c.getDate().getMonth()).toBe(2);
    expect(title()).toBeTruthy();
  });
});

describe('weekNumberAction (CALE-A02-F09)', () => {
  const head = () => host.querySelector<HTMLElement>('th.war-calendar__weeknumber') as HTMLElement;
  it('fires weeknumberclick on pointer and keyboard', () => {
    const c = mount({ weekNumbers: true });
    const seen = vi.fn<(e: { start: Date }) => void>();
    c.on('weeknumberclick', seen);
    head().click();
    head().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(seen).toHaveBeenCalledTimes(2);
    expect(seen.mock.calls[0]?.[0].start.getDay()).toBe(0);
  });
  it('selects the row', () => {
    const c = mount({ weekNumbers: true, weekNumberAction: 'select' });
    const seen = vi.fn();
    c.on('select', seen);
    head().click();
    expect(seen).toHaveBeenCalledTimes(1);
  });
  it('navigates to the week view', () => {
    const c = mount({ weekNumbers: true, weekNumberAction: 'navigate' });
    const seen = vi.fn<(e: { view: string }) => void>();
    c.on('viewchange', seen);
    head().click();
    expect(seen.mock.calls[0]?.[0].view).toBe('week');
  });
});
