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

async function makeView(
  props: Record<string, unknown> = {},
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

// Keep helpers referenced as A04 tests grow
void [pickerDrillButton, pickerNavButton, pressGridKey];

describe('WarMonthYearPicker A04 — Panel Views and Drill Navigation', () => {
  it('MONT-A04-F01 Default Month Grid View', async () => {
    const el = await makeView({ locale: 'en-US', viewYear: 2025 });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(12);
    expect(cells[0]?.textContent?.trim()).toBe('Jan');
    expect(cells[11]?.textContent?.trim()).toBe('Dec');
    expect(cells[2]?.getAttribute('aria-label')).toBe('March 2025');
    expect(pickerGrid(el)?.getAttribute('data-view')).toBe('month');

    const emitted: { year?: number; month?: number }[] = [];
    el.addEventListener('war-value-change', (e) => {
      emitted.push(
        (e as CustomEvent<{ value: { year?: number; month?: number } }>).detail
          .value,
      );
    });
    cells[2]?.click();
    await el.updateComplete;
    expect(emitted[0]?.year).toBe(2025);
    expect(emitted[0]?.month).toBe(3);

    el.show();
    await el.updateComplete;
    expect(pickerCells(el)[2]?.getAttribute('aria-selected')).toBe('true');
  });

  it('MONT-A04-F02 Year Grid View (Decade Page)', async () => {
    const el = await makeView({
      startView: 'year',
      yearsPerPage: 10,
      defaultValue: '2025-03',
      today: new Date(2024, 5, 1),
    });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(10);
    expect(cells[0]?.textContent?.trim()).toBe('2020');
    expect(cells[9]?.textContent?.trim()).toBe('2029');
    expect(pickerDrillButton(el)?.textContent?.trim()).toBe('2020–2029');
    expect(
      cells.find((c) => c.textContent?.trim() === '2024')?.getAttribute('data-today'),
    ).toBe('true');
    expect(
      cells.find((c) => c.textContent?.trim() === '2025')?.getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('MONT-A04-F03 Decade View (Century Page)', async () => {
    const el = await makeView({
      startView: 'decade',
      defaultValue: '2025-03',
      decadeStart: 2000,
    });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(10);
    expect(cells[0]?.textContent?.trim()).toBe('2000–2009');
    expect(cells[2]?.textContent?.trim()).toBe('2020–2029');
    expect(cells[2]?.getAttribute('aria-selected')).toBe('true');
    expect(
      el.shadowRoot?.querySelector('.myp-header-title')?.textContent?.trim(),
    ).toBe('2000–2099');
  });
});
