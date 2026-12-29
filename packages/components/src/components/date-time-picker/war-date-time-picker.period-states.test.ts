// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function mount(props: Partial<WarDateTimePicker> = {}) {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { mode: 'month', closeOnSelect: false, valueType: 'date' }, props);
  document.body.append(el);
  el.show();
  await el.updateComplete;
  await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-cell]')).not.toBeNull());
  return el;
}

const cells = (el: WarDateTimePicker) =>
  [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-cell]')];

async function pick(el: WarDateTimePicker, at: number) {
  cells(el)[at]!.click();
  await el.updateComplete;
}

const getDay = (el: WarDateTimePicker) => {
  const value = el.getValue() as Date;
  return [value.getFullYear(), value.getMonth() + 1, value.getDate()];
};

const march = () => new Date(2024, 2, 15);

describe('war-date-time-picker terminal views and period states', () => {
  afterEach(() => {
    document.body.textContent = '';
    vi.restoreAllMocks();
  });

  it('F07: month mode ends at months and commits the anchored day', async () => {
    const el = await mount({ monthValueAnchor: 'end', viewDate: march() });
    expect(el.setView('day')).toBe(false);
    await pick(el, 1);
    expect(getDay(el)).toEqual([2024, 2, 29]);
    expect(cells(el)[1]!.getAttribute('aria-selected')).toBe('true');
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]');
    if (input) expect(input.value).toBe('2024-02');
  });

  it('F07: date mode with minView month uses the anchor it was given', async () => {
    const el = await mount({ mode: 'date', minView: 'month', monthValueAnchor: 'end', viewDate: march() });
    await pick(el, 1);
    expect(getDay(el)).toEqual([2024, 2, 29]);
  });

  it('F08: year mode commits the anchored day and keeps it', async () => {
    const el = await mount({ mode: 'year', yearValueAnchor: 'end', viewDate: march() });
    expect(el.setView('month')).toBe(false);
    const at = cells(el).findIndex((cell) => cell.textContent.trim() === '2025');
    await pick(el, at);
    expect(getDay(el)).toEqual([2025, 12, 31]);
    el.hide();
    el.show();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[data-selected]')!.textContent.trim()).toBe('2025');
  });

  it('F16: renderMonthCell draws inside the cell and keeps its ARIA', async () => {
    const seen: unknown[] = [];
    const el = await mount({
      viewDate: march(),
      renderMonthCell: (context) => (seen.push(context), `${context.label}: 3`),
    });
    expect(seen[0]).toMatchObject({ view: 'month', iso: '2024-01-01', isSelected: false });
    const cell = cells(el)[0]!;
    expect(cell.textContent).toContain(': 3');
    expect(cell.getAttribute('aria-selected')).toBe('false');
    const id = cell.getAttribute('aria-describedby')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent).toContain(': 3');
  });

  it('F16: a template that throws leaves the label and reports once', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const el = await mount({
      viewDate: march(),
      renderMonthCell: () => {
        throw new Error('no');
      },
    });
    expect(cells(el)[0]!.textContent.trim()).toBe('Jan');
    expect(error).toHaveBeenCalledTimes(1);
  });

  it('F19: a disabled period says why, stays reachable and is not committed', async () => {
    const el = await mount({
      viewDate: march(),
      isMonthDisabled: (date) => date.getUTCMonth() === 1 && { disabled: true, reason: 'Sold out' },
    } as Partial<WarDateTimePicker>);
    const cell = cells(el)[1]!;
    expect(cell.getAttribute('aria-disabled')).toBe('true');
    expect(cell.title).toBe('Sold out');
    expect(cell.disabled).toBe(false);
    await pick(el, 1);
    expect(el.getValue() ?? null).toBeNull();
  });

  it('F19: a disabled year is not drilled into, and a throwing predicate disables nothing', async () => {
    const el = await mount({ mode: 'date', startView: 'year', viewDate: march(), isYearDisabled: () => true });
    await pick(el, 2);
    expect(el.getView()).toBe('year');
    const other = await mount({
      viewDate: march(),
      isMonthDisabled: () => {
        throw new Error('no');
      },
    });
    expect(cells(other)[0]!.hasAttribute('aria-disabled')).toBe(false);
  });

  it('F27: cellClass adds names beside the states, and the indicator can be turned off', async () => {
    const el = await mount({ viewDate: march(), cellClass: (c) => (c.label === 'Mar' ? 'busy' : undefined) });
    await pick(el, 2);
    const cell = cells(el)[2]!;
    expect(cell.classList.contains('busy')).toBe(true);
    expect(cell.classList.contains('cell')).toBe(true);
    expect(cell.getAttribute('part')).toContain('busy');
    expect(cell.hasAttribute('data-selected')).toBe(true);
    const today = await mount({ mode: 'year', showTodayIndicator: false });
    expect(today.shadowRoot!.querySelector('[data-today]')).toBeNull();
    expect(today.shadowRoot!.querySelector('[aria-current=date]')).not.toBeNull();
  });

  it('F06: startView opens each time, clamps to minView and falls back', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const startView of ['day', 'month', 'quarter', 'year', 'decade'] as const) {
      const el = await mount({ mode: 'date', startView, showQuarterView: true });
      expect(el.getView()).toBe(startView);
      el.setView('month');
      await el.updateComplete;
      document.body.tabIndex = -1;
      document.body.focus();
      el.hide();
      await el.updateComplete;
      el.show();
      await el.updateComplete;
      expect(el.getView()).toBe(startView);
      const grid = el.shadowRoot!.querySelector('[role=grid]')!;
      expect(grid.getAttribute('aria-description')!.toLowerCase()).toBe(`${startView} view`);
      expect(grid.getAttribute('aria-label')).toBeTruthy();
    }
    const low = await mount({ mode: 'date', minView: 'month', startView: 'day' });
    expect(low.getView()).toBe('month');
    const bad = await mount({ mode: 'date', startView: 'nope' } as never);
    expect(bad.getView()).toBe('day');
    expect(warn).toHaveBeenCalled();
  });
});
