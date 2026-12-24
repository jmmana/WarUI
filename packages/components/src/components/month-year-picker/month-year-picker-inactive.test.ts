import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import {
  pickerCells,
  pickerGrid,
  pressGridKey,
} from './month-year-picker-testkit.js';

const EVENTS = [
  'war-value-change',
  'war-range-change',
  'war-selection-change',
  'war-view-year-change',
];

async function make(
  props: Partial<WarMonthYearPicker>,
  seen: string[],
  parent: Element = document.body,
) {
  const el = document.createElement('war-month-year-picker');
  Object.assign(el, { viewYear: 2025, inline: true }, props);
  for (const name of EVENTS) el.addEventListener(name, () => seen.push(name));
  parent.append(el);
  await el.updateComplete;
  return el;
}

const nextButton = (el: WarMonthYearPicker) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(
    ".myp-nav-btn[data-nav='next']",
  );

afterEach(() => {
  document.body.replaceChildren();
});

describe('a disabled inline month-year picker', () => {
  for (const selectionMode of ['single', 'range', 'multiple'] as const) {
    it(`refuses pointer and keys in ${selectionMode} mode and says so`, async () => {
      const seen: string[] = [];
      const el = await make({ disabled: true, selectionMode }, seen);
      await vi.waitFor(() => expect(pickerCells(el).length).toBeGreaterThan(0));
      pickerCells(el)[5]!.click();
      pickerCells(el)[7]!.click();
      for (const key of ['ArrowRight', 'PageDown', 'Enter', ' '])
        await pressGridKey(el, key);
      nextButton(el)?.click();
      await el.updateComplete;
      expect(seen).toEqual([]);
      expect(el.viewYear).toBe(2025);
      expect(pickerGrid(el)!.getAttribute('aria-disabled')).toBe('true');
    });
  }

  it('is usable again once enabled', async () => {
    const seen: string[] = [];
    const el = await make({ disabled: true }, seen);
    await vi.waitFor(() => expect(pickerCells(el).length).toBeGreaterThan(0));
    el.disabled = false;
    await el.updateComplete;
    pickerCells(el)[5]!.click();
    expect(seen).toContain('war-value-change');
    expect(pickerGrid(el)!.hasAttribute('aria-disabled')).toBe(false);
  });

  it('still takes a value from code', async () => {
    const el = await make({ disabled: true }, []);
    el.value = '2025-03';
    await el.updateComplete;
    expect(el.value).toBe('2025-03');
  });
});
