import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import type { CalendarToolbarSlots } from './toolbar.js';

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

describe('month and year dropdowns (CALE-A08-F11, F12)', () => {
  const layout = { start: ['prev', 'next', 'monthSelect', 'yearSelect'], center: ['title'], end: [] };
  it('month dropdown moves to the chosen month', () => {
    mount({ toolbarLayout: layout });
    const s = q('.war-calendar__month-select') as HTMLSelectElement;
    expect(s.options.length).toBe(12);
    expect([...s.options].find((o) => o.selected)?.textContent).toBe('March');
    s.value = '5';
    s.dispatchEvent(new Event('change'));
    expect(title()).toBe('June 2026');
  });
  it('year dropdown follows a relative range', () => {
    mount({ toolbarLayout: layout, yearRange: { from: -2, to: 2 } });
    const s = q('.war-calendar__year-select') as HTMLSelectElement;
    expect([...s.options].map((o) => o.value)).toEqual(['2024', '2025', '2026', '2027', '2028']);
    s.value = '2028';
    s.dispatchEvent(new Event('change'));
    expect(title()).toBe('March 2028');
  });
  it('absolute range, swap and min/max intersection', () => {
    mount({ toolbarLayout: layout, yearRange: { from: 1990, to: 2030 } });
    expect((q('.war-calendar__year-select') as HTMLSelectElement).options.length).toBe(41);
    cal?.setOptions({ yearRange: { from: 2030, to: 1990 } });
    expect(cal?.yearOptions().length).toBe(41);
    cal?.setOptions({ minDate: '2000-01-01', maxDate: '2010-12-31' });
    expect(cal?.yearOptions()).toEqual([2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2026]);
  });
  it('a single year disables the control; decade grid pages by 12', () => {
    mount({ toolbarLayout: layout, yearRange: { from: 0, to: 0 } });
    expect((q('.war-calendar__year-select') as HTMLSelectElement).disabled).toBe(true);
    cal?.unmount();
    mount({ titleAction: 'datePicker', pickerGranularity: 'year', yearPickerMode: 'decadeGrid', yearRange: { from: 1980, to: 2060 } });
    cal?.jumpPickerOpen();
    const years = () => [...host.querySelectorAll('.war-calendar__jump-year')].map((b) => b.textContent);
    expect(years().length).toBe(12);
    q('.war-calendar__jump-next')?.click();
    expect(years()[0]).toBe('2033');
  });
});

describe('navigation transitions (CALE-A08-F18)', () => {
  const stub = (matches: boolean) => {
    const calls: { frames: Keyframe[]; duration: number }[] = [];
    const listeners: (() => void)[] = [];
    const cancels: number[] = [];
    HTMLElement.prototype.animate = (frames: Keyframe[], opts: { duration: number }): Animation => {
      calls.push({ frames, duration: opts.duration });
      return { addEventListener: (_: string, f: () => void) => listeners.push(f), cancel: () => cancels.push(1) } as unknown as Animation;
    };
    window.matchMedia = ((q: string) => ({ matches: matches && q.includes('reduce') })) as unknown as typeof window.matchMedia;
    return { calls, listeners, cancels };
  };
  afterEach(() => {
    delete (HTMLElement.prototype as { animate?: unknown }).animate;
  });
  it('slides in the temporal direction and fires navigated after it ends', () => {
    const s = stub(false);
    mount({ navigationTransition: 'slide', transitionDuration: 250 });
    const seen: unknown[] = [];
    cal?.on('navigated', (d) => seen.push(d));
    cal?.next();
    expect(s.calls.at(-1)?.duration).toBe(250);
    expect(JSON.stringify(s.calls.at(-1)?.frames[0])).toContain('translateX(24px)');
    expect(seen.length).toBe(0);
    s.listeners.at(-1)?.();
    expect(seen.length).toBe(1);
    cal?.prev();
    expect(JSON.stringify(s.calls.at(-1)?.frames[0])).toContain('translateX(-24px)');
    cal?.next();
    expect(s.cancels.length).toBeGreaterThan(0);
  });
  it('view changes fade and reduced motion skips the animation', () => {
    const s = stub(false);
    mount({ navigationTransition: 'slide' });
    cal?.setView('week');
    expect(s.calls.at(-1)?.frames[0]).toEqual({ opacity: 0 });
    const r = stub(true);
    cal?.next();
    expect(r.calls.length).toBe(0);
  });
});

describe('toolbar slots (CALE-A08-F20)', () => {
  it('replaces the title and the previous button with live context', () => {
    const toolbarSlots: CalendarToolbarSlots = {
      title: (c) => `[${c.title}|${c.view}]`,
      prevButton: (c) => {
        const b = document.createElement('button');
        b.className = 'custom-prev';
        b.textContent = 'Back';
        b.addEventListener('click', () => c.prev());
        return b;
      },
    };
    mount({ toolbarSlots });
    expect(q('.war-calendar__toolbar-center')?.textContent).toBe('[March 2026|month]');
    q('.custom-prev')?.click();
    expect(q('.war-calendar__toolbar-center')?.textContent).toBe('[February 2026|month]');
    expect(q('.war-calendar__prev')).toBeNull();
    expect(q('.war-calendar__next')).not.toBeNull();
  });
  it('a region slot replaces the whole region and falls back when it returns null', () => {
    mount({ toolbarSlots: { end: () => 'custom end', start: () => null } });
    expect(q('.war-calendar__toolbar-end')?.textContent).toBe('custom end');
    expect(q('.war-calendar__prev')).not.toBeNull();
  });
});

describe('footer toolbar and sticky shortcut (CALE-A08-F22)', () => {
  it('renders a second labelled toolbar in the footer with the same title', () => {
    mount({ footerToolbar: { start: ['prev', 'next'], center: ['title'], end: [] } });
    const footer = q('.war-calendar__footer') as HTMLElement;
    expect(footer.getAttribute('role')).toBe('toolbar');
    expect(footer.getAttribute('aria-label')).toBe('Calendar actions');
    expect(q('.war-calendar__toolbar')?.getAttribute('aria-label')).toBe('Calendar toolbar');
    expect(footer.querySelector('.war-calendar__toolbar-title')?.textContent).toBe(title());
    (footer.querySelector('.war-calendar__next') as HTMLElement).click();
    expect(title()).toBe('April 2026');
    expect(q('.war-calendar__footer .war-calendar__toolbar-title')?.textContent).toBe('April 2026');
  });
  it('stays absent without footerToolbar', () => {
    mount();
    expect(q('.war-calendar__footer')?.getAttribute('role') ?? null).toBeNull();
  });
});

describe('controlled date and view (CALE-A08-F26)', () => {
  it('does not move until the host sets the date', () => {
    mount({ date: '2026-03-11' });
    const seen: string[] = [];
    cal?.on('datechange', (d) => seen.push(d.date.toISOString().slice(0, 7)));
    q('.war-calendar__next')?.click();
    expect(title()).toBe('March 2026');
    expect(seen).toEqual(['2026-04']);
    cal?.setOptions({ date: '2026-04-11' });
    cal?.flush();
    expect(title()).toBe('April 2026');
  });
  it('defaultDate seeds an uncontrolled calendar that still navigates', () => {
    mount({ defaultDate: '2026-08-02' });
    expect(title()).toBe('August 2026');
    q('.war-calendar__next')?.click();
    expect(title()).toBe('September 2026');
  });
  it('controlledView only requests the change', () => {
    mount({ controlledView: true });
    const asked: string[] = [];
    cal?.on('viewrequest', (d) => asked.push(d.view));
    (q('.war-calendar__view-btn[data-view="week"]') as HTMLElement).click();
    expect(asked).toEqual(['week']);
    expect(q('.war-calendar__view-btn[data-view="month"]')?.getAttribute('aria-pressed')).toBe('true');
    cal?.setOptions({ view: 'week' });
    cal?.flush();
    expect(q('.war-calendar__view-btn[data-view="week"]')?.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('RTL toolbar mirroring (CALE-A08-F28)', () => {
  it('flips the arrow hints and keeps the accessible names', () => {
    mount({ direction: 'rtl' });
    expect(q('.war-calendar')?.getAttribute('dir')).toBe('rtl');
    expect(q('.war-calendar__next')?.dataset.arrow).toBe('left');
    expect(q('.war-calendar__prev')?.dataset.arrow).toBe('right');
    expect(q('.war-calendar__next')?.textContent).toBe('Next');
  });
  it('detects RTL from the locale and stays LTR otherwise', () => {
    mount({ locale: 'ar-EG' });
    expect(q('.war-calendar')?.getAttribute('dir')).toBe('rtl');
    cal?.unmount();
    mount({});
    expect(q('.war-calendar__next')?.dataset.arrow).toBe('right');
  });
});
