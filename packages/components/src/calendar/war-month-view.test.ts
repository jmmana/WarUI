import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarMonthView, type WarMonthViewOptions } from './war-month-view.js';

let host: HTMLElement;
let view: WarMonthView | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12));
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  view?.unmount();
  view = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function mount(options: WarMonthViewOptions = {}): WarMonthView {
  view = new WarMonthView(host, options);
  view.mount();
  return view;
}

const cell = (key: string) => host.querySelector(`td[data-date="${key}"]`) as HTMLElement;
const keydown = (el: Element, key: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

describe('CALE-A02-F04 adjacent-month days visibility', () => {
  it('marks every adjacent-month cell with war-cal-day--other-month', () => {
    mount();
    expect(host.querySelectorAll('td')).toHaveLength(42);
    expect(host.querySelectorAll('.war-cal-day--other-month')).toHaveLength(13);
    expect(cell('2024-01-31').classList.contains('war-cal-day--other-month')).toBe(true);
    expect(cell('2024-02-10').classList.contains('war-cal-day--other-month')).toBe(false);
  });

  it('applies the dimmed class only for the dimmed style', () => {
    mount({ adjacentDaysStyle: 'dimmed' });
    expect(cell('2024-03-01').classList.contains('war-cal-day--dimmed')).toBe(true);
    view?.setOptions({ adjacentDaysStyle: 'normal' });
    expect(cell('2024-03-01').classList.contains('war-cal-day--dimmed')).toBe(false);
    expect(cell('2024-03-01').classList.contains('war-cal-day--other-month')).toBe(true);
  });

  it('includes the month name in the label of visible adjacent cells', () => {
    mount();
    expect(cell('2024-01-31').getAttribute('aria-label')).toContain('January');
  });

  it('keeps hidden cells in the grid without number, label or focus', () => {
    mount({ showAdjacentDays: false });
    expect(host.querySelectorAll('td')).toHaveLength(42);
    const hidden = cell('2024-01-31');
    expect(hidden.textContent).toBe('');
    expect(hidden.getAttribute('aria-hidden')).toBe('true');
    expect(hidden.getAttribute('role')).toBe('presentation');
    expect(hidden.hasAttribute('tabindex')).toBe(false);
    expect(hidden.classList.contains('war-cal-day--other-month')).toBe(true);
    expect(cell('2024-02-10').textContent).toBe('10');
  });

  it('does nothing when a hidden cell is clicked', () => {
    mount({ showAdjacentDays: false });
    const clicks: unknown[] = [];
    view?.on('dateClick', (detail) => clicks.push(detail));
    cell('2024-03-01').click();
    expect(clicks).toHaveLength(0);
  });

  it('skips hidden cells in keyboard navigation', () => {
    mount({ showAdjacentDays: false });
    const first = cell('2024-02-01');
    first.focus();
    keydown(first, 'ArrowLeft');
    expect(document.activeElement).toBe(first);
    keydown(first, 'ArrowUp');
    expect(document.activeElement).toBe(first);
    const last = cell('2024-02-29');
    last.focus();
    keydown(last, 'ArrowRight');
    expect(document.activeElement).toBe(last);
    const lastSunday = cell('2024-02-25');
    lastSunday.focus();
    keydown(lastSunday, 'ArrowDown');
    expect(document.activeElement).toBe(lastSunday);
  });

  it('moves into visible adjacent cells with the arrow keys', () => {
    mount();
    const first = cell('2024-02-01');
    first.focus();
    keydown(first, 'ArrowLeft');
    expect(document.activeElement).toBe(cell('2024-01-31'));
  });

  it('keeps a fixed 6-week grid when the whole final row is hidden', () => {
    mount({ weeksMode: 'fixed', showAdjacentDays: false });
    const rows = host.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(6);
    const last = [...(rows[5]?.querySelectorAll('td') ?? [])];
    expect(last).toHaveLength(7);
    expect(last.every((td) => td.classList.contains('war-cal-day--hidden'))).toBe(true);
  });

  it('renders only the needed rows in dynamic mode', () => {
    mount({ weeksMode: 'dynamic' });
    expect(host.querySelectorAll('tbody tr')).toHaveLength(5);
  });

  it('adds classes from dayCellClassNames to visible cells', () => {
    mount({ dayCellClassNames: ({ date }) => (date.getDate() === 14 ? 'holiday x' : undefined) });
    expect(cell('2024-02-14').classList.contains('holiday')).toBe(true);
    expect(cell('2024-02-14').classList.contains('x')).toBe(true);
    expect(cell('2024-02-15').classList.contains('holiday')).toBe(false);
  });

  it('rejects invalid option values', () => {
    expect(() => new WarMonthView(host, { adjacentDaysStyle: 'bold' as 'normal' })).toThrow(
      RangeError,
    );
  });
});

describe('CALE-A02-F05 adjacent-day click behaviour', () => {
  const march = new Date(2024, 2, 1);

  it('always fires dateClick with isOtherMonth, for every action', () => {
    for (const action of ['navigate', 'select', 'none'] as const) {
      const instance = mount({ date: march, adjacentDayClickAction: action });
      const clicks: { isOtherMonth: boolean; dateStr: string }[] = [];
      instance.on('dateClick', (detail) => clicks.push(detail));
      cell('2024-04-02').click();
      cell('2024-03-10').click();
      expect(clicks.map((c) => [c.dateStr, c.isOtherMonth])).toEqual([
        ['2024-04-02', true],
        ['2024-03-10', false],
      ]);
      instance.unmount();
    }
  });

  it("'navigate' fires datesSet for the new month and focuses the date", () => {
    const instance = mount({ date: march, adjacentDayClickAction: 'navigate' });
    const sets: { month: number; year: number }[] = [];
    instance.on('datesSet', (detail) => sets.push(detail));
    cell('2024-04-02').click();
    expect(sets).toHaveLength(1);
    expect(sets[0]).toMatchObject({ year: 2024, month: 4 });
    expect(document.activeElement).toBe(cell('2024-04-02'));
    expect(host.querySelector('table')?.getAttribute('aria-label')).toBe('April 2024');
  });

  it("'select' selects the date and keeps the visible month", () => {
    const instance = mount({ date: march, adjacentDayClickAction: 'select' });
    const sets: unknown[] = [];
    instance.on('datesSet', (detail) => sets.push(detail));
    cell('2024-04-02').click();
    expect(sets).toHaveLength(0);
    expect(host.querySelector('table')?.getAttribute('aria-label')).toBe('March 2024');
    expect(cell('2024-04-02').getAttribute('aria-selected')).toBe('true');
    expect(instance.getSelectedDate()?.getDate()).toBe(2);
  });

  it("'none' produces no state change", () => {
    const instance = mount({ date: march, adjacentDayClickAction: 'none' });
    const events: unknown[] = [];
    instance.on('datesSet', (detail) => events.push(detail));
    instance.on('select', (detail) => events.push(detail));
    const before = cell('2024-04-02').className;
    cell('2024-04-02').click();
    expect(events).toHaveLength(0);
    expect(cell('2024-04-02').className).toBe(before);
    expect(cell('2024-04-02').hasAttribute('aria-selected')).toBe(false);
    expect(host.querySelector('table')?.getAttribute('aria-label')).toBe('March 2024');
  });

  it('treats Enter like a pointer click', () => {
    const instance = mount({ date: march, adjacentDayClickAction: 'navigate' });
    const clicks: { isOtherMonth: boolean }[] = [];
    const sets: { month: number }[] = [];
    instance.on('dateClick', (detail) => clicks.push(detail));
    instance.on('datesSet', (detail) => sets.push(detail));
    keydown(cell('2024-04-02'), 'Enter');
    expect(clicks).toHaveLength(1);
    expect(clicks[0]?.isOtherMonth).toBe(true);
    expect(sets.map((s) => s.month)).toEqual([4]);
    expect(document.activeElement).toBe(cell('2024-04-02'));
  });

  it('announces the configured action with aria-description', () => {
    mount({ date: march, adjacentDayClickAction: 'navigate' });
    expect(cell('2024-04-02').getAttribute('aria-description')).toBe('opens April');
    expect(cell('2024-03-10').hasAttribute('aria-description')).toBe(false);
    view?.setOptions({ adjacentDayClickAction: 'none' });
    expect(cell('2024-04-02').hasAttribute('aria-description')).toBe(false);
  });

  it('fires dateClick but takes no action for days outside validRange', () => {
    const instance = mount({
      date: march,
      adjacentDayClickAction: 'navigate',
      validRange: { end: new Date(2024, 2, 31) },
    });
    const clicks: { isOutOfRange: boolean }[] = [];
    const sets: unknown[] = [];
    instance.on('dateClick', (detail) => clicks.push(detail));
    instance.on('datesSet', (detail) => sets.push(detail));
    cell('2024-04-02').click();
    expect(clicks).toHaveLength(1);
    expect(clicks[0]?.isOutOfRange).toBe(true);
    expect(sets).toHaveLength(0);
    expect(cell('2024-04-02').getAttribute('aria-disabled')).toBe('true');
  });
});

describe('CALE-A02-F06 today, weekend and past-day styling', () => {
  it('marks exactly one cell as today with aria-current', () => {
    mount();
    expect(host.querySelectorAll('.war-cal-day--today')).toHaveLength(1);
    expect(host.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
    expect(cell('2024-02-29').classList.contains('war-cal-day--today')).toBe(true);
    expect(cell('2024-02-29').getAttribute('aria-current')).toBe('date');
  });

  it('does not mark today when nowIndicator is off', () => {
    mount({ nowIndicator: false });
    expect(host.querySelectorAll('.war-cal-day--today')).toHaveLength(0);
    expect(host.querySelectorAll('[aria-current]')).toHaveLength(0);
  });

  it('tints weekends from weekendDays, including regional subsets', () => {
    mount();
    expect(cell('2024-02-03').classList.contains('war-cal-day--weekend')).toBe(true);
    expect(cell('2024-02-05').classList.contains('war-cal-day--weekend')).toBe(false);
    view?.setOptions({ weekendDays: [5, 6] });
    expect(cell('2024-02-02').classList.contains('war-cal-day--weekend')).toBe(true);
    expect(cell('2024-02-04').classList.contains('war-cal-day--weekend')).toBe(false);
    expect(() => view?.setOptions({ weekendDays: [7] })).toThrow(RangeError);
  });

  it('marks past days only when highlightPastDays is on', () => {
    mount();
    expect(host.querySelectorAll('.war-cal-day--past')).toHaveLength(0);
    view?.setOptions({ highlightPastDays: true });
    expect(cell('2024-02-28').classList.contains('war-cal-day--past')).toBe(true);
    expect(cell('2024-02-29').classList.contains('war-cal-day--past')).toBe(false);
    expect(cell('2024-03-01').classList.contains('war-cal-day--past')).toBe(false);
  });

  it('supports now as a Date, a number and a function', () => {
    mount({ now: new Date(2024, 1, 10) });
    expect(cell('2024-02-10').classList.contains('war-cal-day--today')).toBe(true);
    view?.setOptions({ now: new Date(2024, 1, 11).getTime() });
    expect(cell('2024-02-11').classList.contains('war-cal-day--today')).toBe(true);
    view?.setOptions({ now: () => new Date(2024, 1, 12) });
    expect(cell('2024-02-12').classList.contains('war-cal-day--today')).toBe(true);
    expect(host.querySelectorAll('.war-cal-day--today')).toHaveLength(1);
    view?.setOptions({ now: null });
    expect(cell('2024-02-29').classList.contains('war-cal-day--today')).toBe(true);
  });

  it('has no today cell when today falls on a hidden adjacent day', () => {
    mount({ now: new Date(2024, 2, 1), showAdjacentDays: false });
    expect(host.querySelectorAll('.war-cal-day--today')).toHaveLength(0);
    expect(host.querySelectorAll('[aria-current]')).toHaveLength(0);
  });

  it('moves the today class at local midnight without a reload', () => {
    vi.setSystemTime(new Date(2024, 1, 29, 23, 59, 30));
    mount({ date: new Date(2024, 1, 15) });
    expect(cell('2024-02-29').classList.contains('war-cal-day--today')).toBe(true);
    vi.advanceTimersByTime(31_000);
    expect(cell('2024-02-29').classList.contains('war-cal-day--today')).toBe(false);
    expect(cell('2024-02-29').hasAttribute('aria-current')).toBe(false);
    expect(cell('2024-03-01').classList.contains('war-cal-day--today')).toBe(true);
    expect(cell('2024-03-01').getAttribute('aria-current')).toBe('date');
    expect(host.querySelectorAll('.war-cal-day--today')).toHaveLength(1);
  });

  it('keeps focus on the same cell across a rollover', () => {
    vi.setSystemTime(new Date(2024, 1, 29, 23, 59, 30));
    mount({ date: new Date(2024, 1, 15) });
    const focused = cell('2024-02-15');
    focused.focus();
    vi.advanceTimersByTime(31_000);
    expect(document.activeElement).toBe(focused);
  });

  it('schedules no timer for a fixed now and clears it on unmount', () => {
    mount({ now: new Date(2024, 1, 10) });
    expect(vi.getTimerCount()).toBe(0);
    view?.unmount();
    mount();
    expect(vi.getTimerCount()).toBe(1);
    view?.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});