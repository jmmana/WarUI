import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import {
  pickerCells,
  pickerClearButton,
  pickerDrillButton,
  pickerGrid,
  pickerHeader,
  pickerInput,
  pickerModeButtons,
  pickerNavButton,
  pickerPopup,
  pressGridKey,
  typeAndCommit,
} from './month-year-picker-testkit.js';
import {
  parseValue,
  serializeValue,
  type WarMonthYearPickerValue,
} from './month-year-picker-model.js';

async function make(
  props: Record<string, unknown> = {},
): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.viewYear = 2025;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
});

// Keep imports used across incremental A01 tests
void [
  pickerClearButton,
  pickerDrillButton,
  pickerModeButtons,
  pickerNavButton,
  pickerPopup,
  pressGridKey,
  typeAndCommit,
  parseValue,
  serializeValue,
];

describe('WarMonthYearPicker A01 — Core Selection Modes', () => {
  it('MONT-A01-F01 Single month selection (month-only mode)', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make({ mode: 'month', open: true });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(12);
    expect(pickerHeader(el)).toBeNull();
    expect(pickerGrid(el)?.getAttribute('role')).toBe('grid');
    expect(pickerGrid(el)?.getAttribute('data-cols')).toBe('4');

    const events: WarMonthYearPickerValue[] = [];
    el.addEventListener('war-value-change', (e) => {
      events.push((e as CustomEvent<{ value: WarMonthYearPickerValue }>).detail.value);
    });

    // Click March (index 2)
    cells[2]?.click();
    await el.updateComplete;

    expect(events).toHaveLength(1);
    expect(events[0]?.mode).toBe('month');
    expect(events[0]?.month).toBe(3);
    expect('year' in (events[0] ?? {})).toBe(false);
    expect(pickerInput(el)?.value).toBe('March');
    expect(el.open).toBe(false);

    // Reopen and verify aria-selected and monthGridColumns change preserves value
    el.show();
    await el.updateComplete;
    expect(pickerCells(el)[2]?.getAttribute('aria-selected')).toBe('true');

    el.monthGridColumns = 6;
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-cols')).toBe('6');
    expect(el.getValue()?.month).toBe(3);

    // Out-of-range month triggers war-invalid-value
    const invalidEvents: string[] = [];
    el.addEventListener('war-invalid-value', (e) => {
      invalidEvents.push((e as CustomEvent<{ reason: string }>).detail.reason);
    });
    expect(el.selectPeriod({ mode: 'month', month: 13 })).toBe(false);
    expect(invalidEvents.length).toBe(1);

    // Year property in month mode logs dev warning and is ignored
    expect(el.selectPeriod({ mode: 'month', month: 5, year: 2025 })).toBe(true);
    expect(warnSpy).toHaveBeenCalled();
    expect('year' in (el.getValue() ?? {})).toBe(false);
  });
});
