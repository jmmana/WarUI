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
  { id: 'b', title: 'Beta', start: '2026-03-12T11:00', end: '2026-03-12T12:00', extendedProps: { status: 'tentative' } },
  { id: 'c', title: 'Gamma', start: '2026-03-12T13:00', end: '2026-03-12T14:00', extendedProps: { status: 'cancelled' } },
  { id: 'd', title: 'Secret', start: '2026-03-12T15:00', end: '2026-03-12T16:00', extendedProps: { private: true } },
];
const mount = (options: Record<string, unknown> = {}) => {
  cal = new WarCalendar(host, { initialWidth: 900, initialHeight: 600, events, ...options });
  cal.mount();
  return cal;
};
const ev = (id: string) => host.querySelector<HTMLElement>(`.war-calendar__event[data-event-id="${id}"]`);

describe('event rendering options (CALE-A11-F02, F08..F12, F18, F21, F23, F25)', () => {
  it('formats event time with Intl options', () => {
    mount({ locale: 'en-US', eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false } });
    expect(ev('a')?.querySelector('.war-calendar__event-time')?.textContent).toBe('09:00');
  });
  it('adds icons and badges', () => {
    mount({ eventIcon: (e: { id: string }) => (e.id === 'a' ? '*' : null), eventBadges: () => ['R'] });
    expect(ev('a')?.querySelector('.war-calendar__event-icon')?.textContent).toBe('*');
    expect(ev('b')?.querySelector('.war-calendar__event-icon')).toBeNull();
    expect(ev('a')?.querySelector('.war-calendar__event-badge')?.textContent).toBe('R');
  });
  it('marks tentative with a dashed border and cancelled with a strikethrough', () => {
    mount();
    expect(ev('b')?.dataset.status).toBe('tentative');
    expect(ev('b')?.style.cssText).toContain('dashed');
    expect(ev('c')?.querySelector<HTMLElement>('.war-calendar__event-title')?.style.getPropertyValue('text-decoration')).toBe('line-through');
  });
  it('hides cancelled events on request', () => {
    mount({ cancelledEvents: 'hide' });
    expect(ev('c')).toBeNull();
    expect(ev('a')).not.toBeNull();
  });
  it('masks private events', () => {
    mount({ privateEventLabel: 'Busy' });
    expect(ev('d')?.querySelector('.war-calendar__event-title')?.textContent).toBe('Busy');
    expect(ev('d')?.getAttribute('aria-label')).toContain('Busy');
    expect(ev('d')?.getAttribute('aria-label')).not.toContain('Secret');
  });
  it('builds accessible labels and calls the mount hook', () => {
    const seen: string[] = [];
    mount({ eventAriaLabel: (e: { title: string }) => `Event: ${e.title}`, eventDidMount: (i: { event: { id: string } }) => seen.push(i.event.id) });
    expect(ev('a')?.getAttribute('aria-label')).toBe('Event: Alpha');
    expect(seen).toContain('a');
  });
  it('orders events with a comparator', () => {
    mount({ eventOrder: (a: { title: string }, b: { title: string }) => b.title.localeCompare(a.title), maxEventsPerDay: null });
    const cell = host.querySelector('td[data-date="2026-03-12"]');
    const titles = [...(cell?.querySelectorAll('.war-calendar__event-title') ?? [])].map((t) => t.textContent);
    expect(titles).toEqual([...titles].sort().reverse());
  });
});
