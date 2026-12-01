import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  WarMonthView,
  buildMonthGrid,
  localeFirstDay,
  resolveFirstDay,
  resolveLocale,
  type DatesSetPayload,
} from './month-view.js';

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

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const cells = () => [...host.querySelectorAll<HTMLElement>('[role="gridcell"]')];
const headers = () => [...host.querySelectorAll<HTMLElement>('[role="columnheader"]')];
const weekRows = () => host.querySelectorAll('.war-month-view__week');
const dayOf = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!).getDay();
};

function mount(options: ConstructorParameters<typeof WarMonthView>[1] = {}) {
  view = new WarMonthView(host, options);
  view.mount();
  return view;
}

describe('CALE-A02-F01 basic month grid', () => {
  it('shows the month containing the current date with no options', () => {
    mount();
    expect(host.querySelector('.war-month-view__title')?.textContent).toBe('February 2024');
    expect(host.querySelector('[aria-current="date"]')?.getAttribute('data-date')).toBe(
      '2024-02-29',
    );
  });

  it('has the grid, columnheader and gridcell ARIA structure', () => {
    mount({ initialDate: '2025-03-15' });
    const region = host.querySelector('.war-month-view') as HTMLElement;
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Month view, March 2025');
    const grid = host.querySelector('[role="grid"]') as HTMLElement;
    expect(grid).not.toBeNull();
    expect(headers()).toHaveLength(7);
    expect(headers()[0]?.getAttribute('aria-label')).toBe('Sunday');
    expect(cells().length).toBe(42);
    const march15 = cells().find((c) => c.dataset.date === '2025-03-15');
    expect(march15?.getAttribute('aria-label')).toBe('Saturday, March 15, 2025');
  });

  it('renders exactly one day number per cell and always 7 columns', () => {
    mount({ initialDate: '2025-03-15' });
    for (const cell of cells()) {
      expect(cell.querySelectorAll('.war-month-view__day-number')).toHaveLength(1);
    }
    for (const row of weekRows()) expect(row.children).toHaveLength(7);
  });

  it('generates a correct grid for all 12 months', () => {
    for (let month = 0; month < 12; month += 1) {
      for (const firstDay of [0, 1]) {
        const grid = buildMonthGrid(new Date(2025, month, 10), firstDay, 'fixed');
        const flat = grid.weeks.flat();
        expect(flat).toHaveLength(42);
        expect(flat[0]?.getDay()).toBe(firstDay);
        flat.forEach((date, i) => {
          if (i > 0) {
            const prev = flat[i - 1]!;
            expect(date.getTime()).toBe(
              new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1).getTime(),
            );
          }
        });
        const inMonth = flat.filter((d) => d.getMonth() === month);
        expect(inMonth).toHaveLength(new Date(2025, month + 1, 0).getDate());
        expect(grid.activeMonth.getTime()).toBe(new Date(2025, month, 1).getTime());
      }
    }
  });

  it('handles February in leap and non-leap years', () => {
    const leap = buildMonthGrid(new Date(2024, 1, 1), 0, 'fixed').weeks.flat();
    const plain = buildMonthGrid(new Date(2023, 1, 1), 0, 'fixed').weeks.flat();
    expect(leap.filter((d) => d.getMonth() === 1)).toHaveLength(29);
    expect(plain.filter((d) => d.getMonth() === 1)).toHaveLength(28);
  });

  it('fires datesSet once on initial render with start, exclusive end and active month', () => {
    const calls: DatesSetPayload[] = [];
    mount({ datesSet: (payload) => calls.push(payload) });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.start).toEqual(new Date(2024, 0, 28));
    expect(calls[0]?.end).toEqual(new Date(2024, 2, 10));
    expect(calls[0]?.activeMonth).toEqual(new Date(2024, 1, 1));
  });

  it('returns the anchor date from getDate and re-renders for another month', () => {
    const instance = mount({ initialDate: '2025-03-15' });
    expect(instance.getDate()).toEqual(new Date(2025, 2, 15));
    instance.setOptions({ initialDate: '2025-04-02' });
    expect(host.querySelector('.war-month-view__title')?.textContent).toBe('April 2025');
    expect(instance.getDate()).toEqual(new Date(2025, 3, 2));
  });

  it('applies the height option', () => {
    const instance = mount({ height: '600px' });
    const root = host.querySelector('.war-month-view') as HTMLElement;
    expect(root.style.height).toBe('600px');
    instance.setOptions({ height: 'auto' });
    expect(root.style.height).toBe('auto');
    instance.setOptions({ height: 300 });
    expect(root.style.height).toBe('300px');
  });

  it('keeps siblings and removes only its own root on unmount', () => {
    host.append(document.createElement('p'));
    mount();
    expect(host.children).toHaveLength(2);
    view?.unmount();
    expect(host.children).toHaveLength(1);
  });

  it('throws for an invalid target', () => {
    expect(() => new WarMonthView(null as unknown as HTMLElement)).toThrow(TypeError);
  });
});

describe('CALE-A02-F02 first day of week and locale', () => {
  it.each([0, 1, 2, 3, 4, 5, 6])('puts weekday %i in the first column', (firstDay) => {
    mount({ locale: 'en-US', firstDay, initialDate: '2025-03-15' });
    expect(headers()[0]?.getAttribute('aria-label')).toBe(WEEKDAYS[firstDay]);
    expect(dayOf(cells()[0]!.dataset.date!)).toBe(firstDay);
  });

  it('applies the locale default first day when firstDay is not set', () => {
    expect(resolveFirstDay(undefined, 'en-US')).toBe(0);
    expect(resolveFirstDay(undefined, 'de-DE')).toBe(1);
    expect(resolveFirstDay(undefined, 'fr-FR')).toBe(1);
    expect(localeFirstDay('ar-EG')).toBe(6);
    mount({ locale: 'de-DE', initialDate: '2025-03-15' });
    expect(headers()[0]?.getAttribute('aria-label')).toBe('Montag');
  });

  it('lets an explicit firstDay override the locale default', () => {
    mount({ locale: 'de-DE', firstDay: 0, initialDate: '2025-03-15' });
    expect(headers()[0]?.getAttribute('aria-label')).toBe('Sonntag');
  });

  it.each([
    ['en-US', 'March 2025'],
    ['de-DE', 'März 2025'],
    ['fr-FR', 'mars 2025'],
    ['ja-JP', '2025年3月'],
  ])('formats the title for %s', (locale, title) => {
    mount({ locale, initialDate: '2025-03-15' });
    expect(host.querySelector('.war-month-view__title')?.textContent).toBe(title);
    expect(host.querySelector('.war-month-view')?.getAttribute('lang')).toBe(locale);
  });

  it('uses the numbering system of the locale for day numbers', () => {
    mount({ locale: 'ar-EG', initialDate: '2025-03-15' });
    const text = cells()[0]?.textContent ?? '';
    expect(text).toMatch(/[\u0660-\u0669]/);
  });

  it('supports narrow, short and long header formats', () => {
    mount({ locale: 'en-US', dayHeaderFormat: 'narrow', initialDate: '2025-03-15' });
    expect(headers()[0]?.textContent).toBe('S');
    view?.setOptions({ dayHeaderFormat: 'short' });
    expect(headers()[0]?.textContent).toBe('Sun');
    view?.setOptions({ dayHeaderFormat: 'long' });
    expect(headers()[0]?.textContent).toBe('Sunday');
    expect(headers()[0]?.getAttribute('aria-label')).toBe('Sunday');
  });

  it('honours titleFormat', () => {
    mount({ titleFormat: { month: 'short', year: '2-digit' }, initialDate: '2025-03-15' });
    expect(host.querySelector('.war-month-view__title')?.textContent).toBe("Mar 25");
  });

  it('changes locale at runtime without remounting', () => {
    const instance = mount({ locale: 'en-US', initialDate: '2025-03-15' });
    const root = host.querySelector('.war-month-view');
    instance.setOptions({ locale: 'de-DE' });
    expect(host.querySelector('.war-month-view')).toBe(root);
    expect(root?.getAttribute('lang')).toBe('de-DE');
    expect(host.querySelector('.war-month-view__title')?.textContent).toBe('März 2025');
  });

  it('clamps an out-of-range or fractional firstDay and warns in development', () => {
    WarMonthView.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveFirstDay(9, 'en-US')).toBe(6);
    expect(resolveFirstDay(-3, 'en-US')).toBe(0);
    expect(resolveFirstDay(2.7, 'en-US')).toBe(2);
    expect(warn).toHaveBeenCalledTimes(3);
    expect(resolveFirstDay(3, 'en-US')).toBe(3);
    expect(warn).toHaveBeenCalledTimes(3);
  });

  it('falls back to en-US for unknown or malformed locales', () => {
    expect(resolveLocale('zz-ZZ')).toBe('en-US');
    expect(resolveLocale('not a locale!!')).toBe('en-US');
    expect(resolveLocale(undefined)).toBe('en-US');
    mount({ locale: 'not a locale!!', initialDate: '2025-03-15' });
    expect(host.querySelector('.war-month-view')?.getAttribute('lang')).toBe('en-US');
  });
});

describe('CALE-A02-F03 fixed or dynamic week count', () => {
  it('renders 6 rows in fixed mode for every month', () => {
    for (let year = 2010; year < 2030; year += 1) {
      for (let month = 0; month < 12; month += 1) {
        for (let firstDay = 0; firstDay < 7; firstDay += 1) {
          expect(buildMonthGrid(new Date(year, month, 1), firstDay, 'fixed').rows).toBe(6);
        }
      }
    }
  });

  it('uses ceil((leading + days) / 7) rows in dynamic mode over 20 years', () => {
    for (let year = 2010; year < 2030; year += 1) {
      for (let month = 0; month < 12; month += 1) {
        for (let firstDay = 0; firstDay < 7; firstDay += 1) {
          const leading = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
          const days = new Date(year, month + 1, 0).getDate();
          const grid = buildMonthGrid(new Date(year, month, 1), firstDay, 'dynamic');
          const expected = Math.ceil((leading + days) / 7);
          expect(grid.rows).toBe(expected);
          expect(grid.weeks).toHaveLength(expected);
          expect(expected).toBeGreaterThanOrEqual(4);
          expect(expected).toBeLessThanOrEqual(6);
        }
      }
    }
  });

  it('shows 4 rows for February 2026 with firstDay 0 in dynamic mode', () => {
    mount({ initialDate: '2026-02-01', firstDay: 0, weeksMode: 'dynamic' });
    expect(weekRows()).toHaveLength(4);
    expect(host.querySelector('[role="grid"]')?.getAttribute('aria-rowcount')).toBe('5');
  });

  it('shows 6 rows for a 31-day month starting on the last weekday in both modes', () => {
    // March 2025 starts on a Saturday.
    expect(buildMonthGrid(new Date(2025, 2, 1), 0, 'fixed').rows).toBe(6);
    expect(buildMonthGrid(new Date(2025, 2, 1), 0, 'dynamic').rows).toBe(6);
  });

  it('defaults to fixed and fills extra rows with next-month days', () => {
    mount({ initialDate: '2026-02-01', firstDay: 0 });
    expect(weekRows()).toHaveLength(6);
    const outside = cells().filter((c) => c.dataset.outside === 'true');
    expect(outside).toHaveLength(14);
  });

  it('reports a datesSet range that matches the rendered rows', () => {
    const calls: DatesSetPayload[] = [];
    mount({
      initialDate: '2026-02-01',
      firstDay: 0,
      weeksMode: 'dynamic',
      datesSet: (payload) => calls.push(payload),
    });
    const all = cells();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.start).toEqual(new Date(2026, 1, 1));
    expect(calls[0]?.end).toEqual(new Date(2026, 2, 1));
    expect(all[0]?.dataset.date).toBe('2026-02-01');
    expect(all.at(-1)?.dataset.date).toBe('2026-02-28');

    view?.setOptions({ weeksMode: 'fixed' });
    expect(calls).toHaveLength(2);
    expect(calls[1]?.end).toEqual(new Date(2026, 2, 15));
    expect(cells().at(-1)?.dataset.date).toBe('2026-03-14');
  });

  it('switches mode at runtime without losing the current date', () => {
    const instance = mount({ initialDate: '2026-02-10', weeksMode: 'fixed' });
    instance.setOptions({ weeksMode: 'dynamic' });
    expect(instance.getDate()).toEqual(new Date(2026, 1, 10));
    expect(host.querySelector('.war-month-view__title')?.textContent).toBe('February 2026');
    expect(weekRows()).toHaveLength(4);
  });

  it('does not re-emit datesSet when the visible range is unchanged', () => {
    const calls: DatesSetPayload[] = [];
    const instance = mount({ datesSet: (payload) => calls.push(payload) });
    instance.setOptions({ locale: 'en-GB', firstDay: 0 });
    instance.setOptions({ dayHeaderFormat: 'long' });
    expect(calls).toHaveLength(1);
  });

  it('falls back to fixed for an invalid weeksMode', () => {
    mount({ initialDate: '2026-02-01', weeksMode: 'bogus' as 'fixed' });
    expect(weekRows()).toHaveLength(6);
  });
});