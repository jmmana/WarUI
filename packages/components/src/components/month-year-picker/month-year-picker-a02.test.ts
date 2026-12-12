import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import type { WarMonthYearPickerRangeValue } from './month-year-picker-range.js';

async function makeRange(
  props: Record<string, unknown> = {},
): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.selectionMode = 'range';
  el.viewYear = 2024;
  el.open = true;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function rangeCell(
  el: WarMonthYearPicker,
  key: string,
): HTMLButtonElement | null {
  return (
    el.shadowRoot?.querySelector<HTMLButtonElement>(
      `.myp-cell[data-range-key='${key}']`,
    ) ?? null
  );
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('WarMonthYearPicker A02 — Range Selection', () => {
  it('MONT-A02-F01 Basic month range selection', async () => {
    const el = await makeRange({ granularity: 'month' });
    const commits: WarMonthYearPickerRangeValue[] = [];
    el.addEventListener('war-range-commit', (e) => {
      commits.push((e as CustomEvent<WarMonthYearPickerRangeValue>).detail);
    });

    // First click sets start and leaves end null
    rangeCell(el, '2024-03')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 3 },
      end: null,
    });
    expect(commits).toHaveLength(0);

    // Second click sets end and emits rangeCommit once
    rangeCell(el, '2024-08')?.click();
    await el.updateComplete;
    expect(commits).toHaveLength(1);
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 3 },
      end: { year: 2024, month: 8 },
    });
    expect(rangeCell(el, '2024-03')?.getAttribute('data-range-state')).toBe('start');
    expect(rangeCell(el, '2024-05')?.getAttribute('data-range-state')).toBe('in-range');
    expect(rangeCell(el, '2024-08')?.getAttribute('data-range-state')).toBe('end');

    // Third click starts a new range
    rangeCell(el, '2024-10')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 10 },
      end: null,
    });

    // Switching back to single clears range state
    el.selectionMode = 'single';
    await el.updateComplete;
    expect(el.getRangeValue()).toBeNull();
  });

  it('MONT-A02-F02 Year range selection', async () => {
    const el = await makeRange({ granularity: 'year', yearsPerPage: 12 });
    rangeCell(el, '2020')?.click();
    await el.updateComplete;
    rangeCell(el, '2025')?.click();
    await el.updateComplete;

    // Start uses month 1, end uses month 12
    expect(el.getRangeValue()).toEqual({
      start: { year: 2020, month: 1 },
      end: { year: 2025, month: 12 },
    });
    expect(rangeCell(el, '2023')?.getAttribute('data-range-state')).toBe('in-range');

    // Changing granularity normalizes complete range
    el.granularity = 'month';
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2020, month: 1 },
      end: { year: 2025, month: 12 },
    });
  });
});
