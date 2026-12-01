import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatIsoDate } from './month-math.js';
import {
  type DatesSetDetail,
  WarMonthView,
  type WarMonthViewOptions,
} from './war-month-view.js';

let host: HTMLElement;
let view: WarMonthView | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12));
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  view?.unmount();
  view = undefined;
  host.remove();
  WarMonthView.development = false;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const make = (options: WarMonthViewOptions = {}): WarMonthView => {
  view = new WarMonthView(host, options);
  return view;
};
const titleEl = () => host.querySelector('.war-month-view__title') as HTMLElement;
const titleOf = () => titleEl().textContent;
const button = (label: string) =>
  host.querySelector(`[aria-label="${label}"]`) as HTMLButtonElement;
const rowheaders = () => [...host.querySelectorAll('[role="rowheader"]')];

describe('CALE-A02-F07 month navigation', () => {
  it('renders the month title and labelled toolbar buttons', () => {
    make({ date: '2025-03-15' }).mount();
    expect(titleOf()).toBe('March 2025');
    expect(host.querySelector('[role="toolbar"]')).not.toBeNull();
    expect(button('Previous month')).not.toBeNull();
    expect(button('Next month')).not.toBeNull();
    expect(button('Today')).not.toBeNull();
  });

  it('next() moves one calendar month from the 31st', () => {
    const v = make({ date: '2025-01-31' });
    v.mount();
    expect(v.next()).toBe(true);
    expect(titleOf()).toBe('February 2025');
  });

  it('handles year boundaries in both directions', () => {
    const v = make({ date: '2025-01-10' });
    v.mount();
    v.prev();
    expect(titleOf()).toBe('December 2024');
    v.next();
    expect(titleOf()).toBe('January 2025');
  });

  it('gotoDate accepts a Date, an ISO string and a timestamp', () => {
    const v = make({ date: '2025-03-15' });
    v.mount();
    v.gotoDate(new Date(2024, 11, 25));
    expect(titleOf()).toBe('December 2024');
    v.gotoDate('2023-07-04');
    expect(titleOf()).toBe('July 2023');
    v.gotoDate(new Date(2022, 4, 9).getTime());
    expect(titleOf()).toBe('May 2022');
    v.gotoDate('2025-03');
    expect(titleOf()).toBe('March 2025');
    expect(() => v.gotoDate('invalid')).toThrow(RangeError);
  });

  it('incrementDate accepts months and years and rejects fractions', () => {
    const v = make({ date: '2025-03-15' });
    v.mount();
    v.incrementDate({ years: 1, months: 2 });
    expect(titleOf()).toBe('May 2026');
    v.incrementDate(-14);
    expect(titleOf()).toBe('March 2025');
    expect(() => v.incrementDate(1.5)).toThrow(RangeError);
  });

  it('emits datesSet once on mount and once per navigation', () => {
    const v = make({ date: '2025-03-15', firstDay: 1 });
    const events: DatesSetDetail[] = [];
    v.on('datesSet', (detail) => events.push(detail));
    v.mount();
    expect(events).toHaveLength(1);
    v.next();
    expect(events).toHaveLength(2);
    expect(v.gotoDate('2025-04-20')).toBe(false);
    expect(events).toHaveLength(2);
    const last = events[1] as DatesSetDetail;
    expect(formatIsoDate(last.monthStart)).toBe('2025-04-01');
    expect(formatIsoDate(last.monthEnd)).toBe('2025-05-01');
    expect(formatIsoDate(last.start)).toBe('2025-03-31');
    expect(last.title).toBe('April 2025');
  });

  it('does not emit datesSet for navigation before mount', () => {
    const v = make({ date: '2025-03-15' });
    const events: DatesSetDetail[] = [];
    v.on('datesSet', (detail) => events.push(detail));
    v.gotoDate('2025-09-01');
    expect(events).toHaveLength(0);
    v.mount();
    expect(events).toHaveLength(1);
    expect(titleOf()).toBe('September 2025');
  });

  it('navigates programmatically when the toolbar is hidden', () => {
    const v = make({ date: '2025-03-15', headerToolbar: false });
    v.mount();
    expect(host.querySelector('[role="toolbar"]')).toBeNull();
    v.next();
    expect(host.querySelector('table')?.getAttribute('aria-label')).toBe('April 2025');
  });

  it('can toggle the toolbar with setOptions without losing the month', () => {
    const v = make({ date: '2025-03-15' });
    v.mount();
    v.setOptions({ headerToolbar: false });
    expect(host.querySelector('[role="toolbar"]')).toBeNull();
    v.setOptions({ headerToolbar: 'prev today next title' });
    expect(titleOf()).toBe('March 2025');
  });

  it('blocks navigation outside validRange and disables the button', () => {
    const v = make({
      date: '2025-03-15',
      validRange: { start: '2025-02-10', end: '2025-05-01' },
    });
    v.mount();
    expect(v.next()).toBe(true);
    expect(v.next()).toBe(false);
    expect(titleOf()).toBe('April 2025');
    expect(button('Next month').disabled).toBe(true);
    v.prev();
    v.prev();
    expect(titleOf()).toBe('February 2025');
    expect(v.prev()).toBe(false);
    expect(button('Previous month').disabled).toBe(true);
    expect(v.gotoDate('2030-01-01')).toBe(false);
  });

  it('disables the today button while the shown month contains today', () => {
    const v = make({ date: '2024-02-10' });
    v.mount();
    expect(button('Today').disabled).toBe(true);
    v.next();
    expect(button('Today').disabled).toBe(false);
    button('Today').click();
    v.flush();
    expect(titleOf()).toBe('February 2024');
    expect(button('Today').disabled).toBe(true);
  });

  it('coalesces rapid toolbar clicks into one navigation', () => {
    const v = make({ date: '2025-03-15' });
    const events: DatesSetDetail[] = [];
    v.on('datesSet', (detail) => events.push(detail));
    v.mount();
    const next = button('Next month');
    next.click();
    next.click();
    next.click();
    expect(events).toHaveLength(1);
    v.flush();
    expect(events).toHaveLength(2);
    expect(titleOf()).toBe('June 2025');
  });

  it('keeps one polite live region whose text changes on navigation', () => {
    const v = make({ date: '2025-03-15' });
    v.mount();
    const title = titleEl();
    expect(title.getAttribute('aria-live')).toBe('polite');
    const before = title.textContent;
    v.next();
    expect(titleEl()).toBe(title);
    expect(title.textContent).not.toBe(before);
    expect(title.textContent).toBe('April 2025');
  });

  it('keeps pre-existing children and removes only its own root', () => {
    host.append(document.createElement('p'));
    const v = make();
    v.mount();
    v.unmount();
    expect(host.children).toHaveLength(1);
  });
});

describe('CALE-A02-F08 week numbers column', () => {
  const weeks = { date: '2025-03-15', firstDay: 1, weekNumbers: true } as const;

  it('renders no week column by default', () => {
    make({ date: '2025-03-15' }).mount();
    expect(rowheaders()).toHaveLength(0);
  });

  it('renders ISO week numbers as labelled rowheaders', () => {
    make(weeks).mount();
    const headers = rowheaders();
    expect(headers.map((el) => el.getAttribute('aria-label'))).toEqual([
      'Week 9',
      'Week 10',
      'Week 11',
      'Week 12',
      'Week 13',
      'Week 14',
    ]);
    expect(headers.map((el) => el.textContent)).toEqual(['9', '10', '11', '12', '13', '14']);
    expect(headers[0]?.tagName).toBe('TH');
  });

  it('adds a visually hidden column header', () => {
    make(weeks).mount();
    const corner = host.querySelector('thead th') as HTMLElement;
    expect(corner.textContent).toBe('Week');
    expect(corner.querySelector('span')?.style.clipPath).toBe('inset(50%)');
  });

  it('applies weekNumberFormat as a prefix to computed numbers', () => {
    make({ ...weeks, weekNumberFormat: 'KW ' }).mount();
    expect(rowheaders()[0]?.textContent).toBe('KW 9');
    expect(rowheaders()[0]?.getAttribute('aria-label')).toBe('Week 9');
  });

  it('switches rules at runtime', () => {
    const v = make({ date: '2021-01-15', firstDay: 0, weekNumbers: true });
    v.mount();
    expect(rowheaders()[0]?.textContent).toBe('53');
    v.setOptions({ weekNumberRule: 'locale' });
    expect(rowheaders()[0]?.textContent).toBe('1');
    expect(rowheaders()[1]?.textContent).toBe('2');
  });

  it('renders the custom calculation as given', () => {
    const seen: string[] = [];
    make({
      ...weeks,
      weekNumberRule: 'custom',
      weekNumberFormat: 'ignored ',
      weekNumberCalculation: (start) => {
        seen.push(formatIsoDate(start));
        return `R${start.getDate()}`;
      },
    }).mount();
    expect(seen[0]).toBe('2025-02-24');
    expect(seen).toHaveLength(6);
    expect(rowheaders()[0]?.textContent).toBe('R24');
  });

  it('places the week column first and marks RTL on the grid', () => {
    make({ ...weeks, direction: 'rtl' }).mount();
    const table = host.querySelector('table') as HTMLTableElement;
    expect(table.getAttribute('dir')).toBe('rtl');
    expect(table.querySelector('tbody tr')?.firstElementChild?.getAttribute('role')).toBe(
      'rowheader',
    );
  });

  it('warns in development when the ISO rule meets another firstDay', () => {
    WarMonthView.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    make({ date: '2025-03-15', firstDay: 0, weekNumbers: true }).mount();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('rejects an unknown rule', () => {
    expect(() => make({ weekNumberRule: 'x' as 'iso' })).toThrow(RangeError);
  });
});

describe('CALE-A02-F09 interactive week numbers', () => {
  const interactive = {
    date: '2025-03-15',
    firstDay: 1,
    weekNumbers: true,
    weekNumberAction: 'select',
  } as const;
  const weekButtons = () =>
    [...host.querySelectorAll<HTMLButtonElement>('.war-month-view__week-button')];

  it('keeps week numbers passive when the action is none', () => {
    make({ ...interactive, weekNumberAction: 'none' }).mount();
    expect(weekButtons()).toHaveLength(0);
  });

  it('select emits weekNumberClick and select with an exclusive end', () => {
    const v = make(interactive);
    const clicks: unknown[] = [];
    const selects: unknown[] = [];
    v.on('weekNumberClick', (d) =>
      clicks.push({ s: formatIsoDate(d.start), e: formatIsoDate(d.end), w: d.weekNumber }),
    );
    v.on('select', (d) => selects.push({ s: formatIsoDate(d.start), e: formatIsoDate(d.end) }));
    v.mount();
    const first = weekButtons()[0] as HTMLButtonElement;
    first.click();
    expect(clicks).toEqual([{ s: '2025-02-24', e: '2025-03-03', w: 9 }]);
    expect(selects).toEqual([{ s: '2025-02-24', e: '2025-03-03' }]);
    const selected = [...host.querySelectorAll<HTMLElement>('td[data-selected]')];
    expect(selected).toHaveLength(7);
    expect(selected[0]?.dataset.date).toBe('2025-02-24');
    expect(selected[6]?.dataset.date).toBe('2025-03-02');
    expect(weekButtons()[0]).toBe(first);
    expect(formatIsoDate(v.getSelection()?.end as Date)).toBe('2025-03-03');
  });

  it('navigate warns and does nothing without a registered week view', () => {
    WarMonthView.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const v = make({ ...interactive, weekNumberAction: 'navigate' });
    const selects: unknown[] = [];
    v.on('select', (d) => selects.push(d));
    v.mount();
    (weekButtons()[1] as HTMLButtonElement).click();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toMatch(/week view/);
    expect(selects).toHaveLength(0);
    expect(host.querySelector('td[data-selected]')).toBeNull();
  });

  it('navigate calls the registered week view', () => {
    const v = make({ ...interactive, weekNumberAction: 'navigate' });
    const seen: unknown[] = [];
    v.registerView('week', (d) => seen.push({ s: formatIsoDate(d.start), w: d.weekNumber }));
    v.mount();
    (weekButtons()[1] as HTMLButtonElement).click();
    expect(seen).toEqual([{ s: '2025-03-03', w: 10 }]);
  });

  it('week buttons are focusable, reachable before the day cells of their row', () => {
    make(interactive).mount();
    const first = weekButtons()[0] as HTMLButtonElement;
    expect(first.type).toBe('button');
    expect(first.disabled).toBe(false);
    expect(first.tabIndex).toBeGreaterThanOrEqual(0);
    expect(first.closest('[role="rowheader"]')).not.toBeNull();
    first.focus();
    expect(document.activeElement).toBe(first);
    const firstDay = first.closest('tr')?.querySelector('td') as HTMLElement;
    expect(first.compareDocumentPosition(firstDay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('weekNumberContent replaces the cell markup', () => {
    make({
      ...interactive,
      weekNumberContent: ({ weekNumber }) => {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = `W${weekNumber}`;
        return badge;
      },
    }).mount();
    const badges = host.querySelectorAll('.badge');
    expect(badges).toHaveLength(6);
    expect(badges[0]?.textContent).toBe('W9');
    expect(badges[0]?.closest('button')).not.toBeNull();
  });

  it('weekNumberContent falls back to the default for undefined', () => {
    make({ ...interactive, weekNumberAction: 'none', weekNumberContent: () => undefined }).mount();
    expect(rowheaders()[0]?.textContent).toBe('9');
  });
});