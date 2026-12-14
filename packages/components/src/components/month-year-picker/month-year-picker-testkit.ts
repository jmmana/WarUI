import type { WarMonthYearPicker } from './war-month-year-picker.js';

export function pickerInput(el: WarMonthYearPicker): HTMLInputElement | null {
  return el.shadowRoot?.querySelector<HTMLInputElement>('.myp-input') ?? null;
}

export function pickerPopup(el: WarMonthYearPicker): HTMLElement | null {
  return el.shadowRoot?.querySelector<HTMLElement>('.myp-popup') ?? null;
}

export function pickerHeader(el: WarMonthYearPicker): HTMLElement | null {
  return el.shadowRoot?.querySelector<HTMLElement>('.myp-header') ?? null;
}

export function pickerGrid(el: WarMonthYearPicker): HTMLElement | null {
  return el.shadowRoot?.querySelector<HTMLElement>('.myp-grid') ?? null;
}

export function pickerCells(el: WarMonthYearPicker): HTMLButtonElement[] {
  return Array.from(
    el.shadowRoot?.querySelectorAll<HTMLButtonElement>('.myp-cell') ?? [],
  );
}

export function pickerModeButtons(el: WarMonthYearPicker): HTMLButtonElement[] {
  return Array.from(
    el.shadowRoot?.querySelectorAll<HTMLButtonElement>('.myp-mode-btn') ?? [],
  );
}

export function pickerNavButton(
  el: WarMonthYearPicker,
  dir: 'prev' | 'next',
): HTMLButtonElement | null {
  return (
    el.shadowRoot?.querySelector<HTMLButtonElement>(
      `.myp-nav-btn[data-nav='${dir}']`,
    ) ?? null
  );
}

export function pickerDrillButton(
  el: WarMonthYearPicker,
): HTMLButtonElement | null {
  return (
    el.shadowRoot?.querySelector<HTMLButtonElement>(
      '.myp-header-btn[data-action="drill-up"]',
    ) ?? null
  );
}

export function pickerClearButton(
  el: WarMonthYearPicker,
): HTMLButtonElement | null {
  return (
    el.shadowRoot?.querySelector<HTMLButtonElement>(
      '.myp-icon-btn[data-action="clear"]',
    ) ?? null
  );
}

export async function pressGridKey(
  el: WarMonthYearPicker,
  key: string,
  opts: KeyboardEventInit = {},
): Promise<void> {
  const grid = pickerGrid(el);
  grid?.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true, ...opts }),
  );
  await el.updateComplete;
}

export async function typeAndCommit(
  el: WarMonthYearPicker,
  text: string,
): Promise<void> {
  const input = pickerInput(el);
  if (!input) return;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
  );
  await el.updateComplete;
}
