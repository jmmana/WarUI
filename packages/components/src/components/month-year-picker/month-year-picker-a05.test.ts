import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import {
  pickerCells,
  pickerDrillButton,
  pickerGrid,
  pickerNavButton,
  pressGridKey,
} from './month-year-picker-testkit.js';

async function makeNav(
  props: Partial<WarMonthYearPicker> = {},
): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.viewYear = 2025;
  el.open = true;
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

// Keep helpers referenced as A05 tests grow
void [pickerCells, pickerDrillButton, pickerGrid, pressGridKey];

describe('WarMonthYearPicker A05 — Navigation Controls', () => {
  it('MONT-A05-F01 Previous and next buttons step through years', async () => {
    const el = await makeNav({ viewYear: 2025, value: '2025-03' });
    const events: Array<{ direction: string; viewDate: string }> = [];
    el.addEventListener('war-navigate', (e) => {
      const d = (e as unknown as CustomEvent<{ direction: string; viewDate: string }>).detail;
      events.push({ direction: d.direction, viewDate: d.viewDate });
    });

    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2026);
    expect(el.getValue()?.key).toBe('2025-03');
    expect(events[0]).toEqual({ direction: 'next', viewDate: '2026-01' });

    pickerNavButton(el, 'prev')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2025);
    expect(events[1]).toEqual({ direction: 'prev', viewDate: '2025-01' });

    // showNavButtons=false removes both buttons from DOM
    el.showNavButtons = false;
    await el.updateComplete;
    expect(pickerNavButton(el, 'prev')).toBeNull();
    expect(pickerNavButton(el, 'next')).toBeNull();
  });
});
