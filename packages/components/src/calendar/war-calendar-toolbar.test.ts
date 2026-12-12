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
  cal = new WarCalendar(host, { initialWidth: 900, initialHeight: 600, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, ...options });
  cal.mount();
  return cal;
};
const q = (sel: string) => host.querySelector<HTMLElement>(sel);
const title = () => q('.war-calendar__toolbar-title')?.textContent;

describe('built-in toolbar (CALE-A08-F01..F09, F13, F14, F19, F21, F24, F25)', () => {
  it('renders prev, next, today, title and views and navigates', () => {
    mount();
    expect(title()).toBe('March 2026');
    q('.war-calendar__next')?.click();
    expect(title()).toBe('April 2026');
    q('.war-calendar__prev')?.click();
    q('.war-calendar__prev')?.click();
    expect(title()).toBe('February 2026');
  });
  it('disables Today while the range contains today', () => {
    mount();
    expect((q('.war-calendar__today') as HTMLButtonElement).disabled).toBe(true);
    q('.war-calendar__next')?.click();
    expect((q('.war-calendar__today') as HTMLButtonElement).disabled).toBe(false);
    q('.war-calendar__today')?.click();
    expect(title()).toBe('March 2026');
  });
  it('switches views from buttons or a select', () => {
    const c = mount();
    q('[data-view="week"]')?.click();
    expect(c.getOption('view')).toBe('week');
    expect(q('[data-view="week"]')?.getAttribute('aria-pressed')).toBe('true');
    c.setOptions({ viewSwitcher: 'select' });
    c.flush();
    const select = q('select') as HTMLSelectElement;
    select.value = 'day';
    select.dispatchEvent(new Event('change'));
    expect(c.getOption('view')).toBe('day');
  });
  it('steps by navigationStep days', () => {
    const c = mount({ view: 'week', navigationStep: 3 });
    const before = c.getDate();
    c.next();
    expect(c.getDate().getDate()).toBe(new Date(before.getFullYear(), before.getMonth(), before.getDate() + 3).getDate());
  });
  it('formats the title with a function', () => {
    mount({ titleFormat: (r: { view: string }) => `Custom ${r.view}` });
    expect(title()).toBe('Custom month');
  });
  it('stops at minDate and maxDate', () => {
    const c = mount({ minDate: '2026-03-01', maxDate: '2026-03-31' });
    c.next();
    expect(c.getDate().getMonth()).toBe(2);
    expect((q('.war-calendar__next') as HTMLButtonElement).disabled).toBe(true);
    c.goTo(new Date(2025, 0, 5));
    expect(c.getDate().getDate()).toBe(1);
  });
  it('lets beforenavigate listeners cancel', () => {
    const c = mount();
    c.on('beforenavigate', () => false);
    c.next();
    expect(title()).toBe('March 2026');
  });
  it('waits for an async guard', async () => {
    const c = mount({ beforeNavigate: () => Promise.resolve(true) });
    c.next();
    expect(title()).toBe('March 2026');
    await vi.waitFor(() => expect(title()).toBe('April 2026'));
    c.setOptions({ beforeNavigate: () => Promise.resolve(false) });
    c.flush();
    c.next();
    await Promise.resolve();
    await Promise.resolve();
    expect(title()).toBe('April 2026');
  });
  it('renders custom buttons and responsive layouts', () => {
    const click = vi.fn();
    mount({
      toolbarLayout: { start: ['prev'], end: ['export'] },
      toolbarButtons: [{ id: 'export', label: 'Export', onClick: click }],
      toolbarLayouts: [{ minWidth: 2000, layout: { start: ['prev', 'next'] } }],
    });
    q('[data-button-id="export"]')?.click();
    expect(click).toHaveBeenCalledTimes(1);
    expect(q('.war-calendar__next')).toBeNull();
  });
  it('supports keyboard shortcuts when enabled', () => {
    const c = mount({ navShortcuts: true });
    const body = q('.war-calendar__body') as HTMLElement;
    body.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    expect(c.getDate().getMonth()).toBe(3);
    body.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(c.getDate().getMonth()).toBe(2);
  });
});

describe('jump-to-date popover (CALE-A08-F10)', () => {
  it('opens from the title, navigates on pick and closes', () => {
    mount({ titleAction: 'datePicker' });
    const t = q('.war-calendar__title-button') as HTMLButtonElement;
    expect(t.getAttribute('aria-haspopup')).toBe('dialog');
    t.click();
    const dlg = q('.war-calendar__jump');
    expect(dlg?.getAttribute('role')).toBe('dialog');
    expect(dlg?.getAttribute('aria-modal')).toBe('false');
    q('.war-calendar__jump-next')?.click();
    [...host.querySelectorAll<HTMLElement>('.war-calendar__jump-day')].find((b) => b.textContent === '20')?.click();
    expect(q('.war-calendar__jump')).toBeNull();
    expect(cal?.getDate().getMonth()).toBe(3);
  });
  it('closes on Escape and does not navigate', () => {
    mount({ titleAction: 'datePicker' });
    cal?.jumpPickerOpen();
    expect(cal?.isJumpPickerOpen()).toBe(true);
    q('.war-calendar__jump-day')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(cal?.isJumpPickerOpen()).toBe(false);
    expect(cal?.getDate().getMonth()).toBe(2);
  });
  it('month granularity lists the twelve months', () => {
    mount({ titleAction: 'datePicker', pickerGranularity: 'month' });
    cal?.jumpPickerOpen();
    expect(host.querySelectorAll('.war-calendar__jump-month').length).toBe(12);
    (host.querySelectorAll('.war-calendar__jump-month')[5] as HTMLElement).click();
    expect(cal?.getDate().getMonth()).toBe(5);
  });
});
