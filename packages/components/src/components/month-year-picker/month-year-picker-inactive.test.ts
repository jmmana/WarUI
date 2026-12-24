import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import { pickerCells, pickerGrid } from './month-year-picker-testkit.js';

const EVENTS = ['war-value-change', 'war-range-change', 'war-selection-change', 'war-view-year-change', 'war-navigate'];
const MODES = ['single', 'range', 'multiple'] as const;
const KEYS: readonly KeyboardEventInit[] = [
  { key: 'a', ctrlKey: true },
  { key: 'a', metaKey: true },
  { key: 'Enter', ctrlKey: true },
  { key: ' ', ctrlKey: true },
  { key: 'ArrowRight' },
  { key: 'PageDown' },
  { key: 'Enter' },
  { key: ' ' },
];

async function make(props: Partial<WarMonthYearPicker>, seen: string[] = [], parent: Element = document.body) {
  const el = document.createElement('war-month-year-picker');
  Object.assign(el, { viewYear: 2025, inline: true, wheelNavigation: true, swipeNavigation: true }, props);
  for (const name of EVENTS) el.addEventListener(name, () => seen.push(name));
  parent.append(el);
  await el.updateComplete;
  await vi.waitFor(() => expect(pickerCells(el).length).toBeGreaterThan(0));
  return el;
}

const find = <T extends Element>(el: WarMonthYearPicker, selector: string) => el.shadowRoot!.querySelector<T>(selector);

function send(node: Element, event: Event): void {
  node.dispatchEvent(event);
}

function swipe(node: Element): void {
  const at = (x: number) => [{ clientX: x, clientY: 0 }];
  send(node, Object.assign(new Event('touchstart', { bubbles: true, composed: true }), { touches: at(200) }));
  send(node, Object.assign(new Event('touchend', { bubbles: true, composed: true }), { changedTouches: at(20) }));
}

/** Every way a person has to change the picker, short of a native control. */
async function use(el: WarMonthYearPicker): Promise<void> {
  const grid = pickerGrid(el)!;
  pickerCells(el)[5]!.click();
  pickerCells(el)[7]!.click();
  for (const key of KEYS) send(pickerCells(el)[3]!, new KeyboardEvent('keydown', { ...key, bubbles: true, composed: true }));
  find<HTMLButtonElement>(el, ".myp-nav-btn[data-nav='next']")?.click();
  send(grid, new WheelEvent('wheel', { deltaY: 100, bubbles: true, composed: true }));
  swipe(grid);
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('a disabled inline month-year picker', () => {
  for (const selectionMode of MODES) {
    for (const by of ['disabled', 'fieldset'] as const) {
      it(`refuses pointer, keys, wheel and touch in ${selectionMode} mode (${by})`, async () => {
        const seen: string[] = [];
        let parent: Element = document.body;
        if (by === 'fieldset') {
          parent = document.body.appendChild(document.createElement('fieldset'));
        }
        const el = await make({ selectionMode, disabled: by === 'disabled' }, seen, parent);
        // The test DOM has no form association: the callback is what a fieldset calls.
        if (by === 'fieldset') el.formDisabledCallback(true);
        await el.updateComplete;
        await use(el);
        expect(seen).toEqual([]);
        expect(el.viewYear).toBe(2025);
        expect(pickerGrid(el)!.getAttribute('aria-disabled')).toBe('true');
        expect(pickerCells(el).every((cell) => cell.disabled)).toBe(true);
      });
    }
  }

  it('refuses typing in the range inputs', async () => {
    const seen: string[] = [];
    const el = await make({ disabled: true, selectionMode: 'range', showInputs: true }, seen);
    const start = find<HTMLInputElement>(el, '[data-range-input=start]')!;
    expect(start.disabled).toBe(true);
    start.value = '2025-03';
    send(start, new Event('input', { bubbles: true, composed: true }));
    send(start, new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    send(start, new Event('blur'));
    await el.updateComplete;
    expect(seen).toEqual([]);
  });

  it('refuses the header year select', async () => {
    const seen: string[] = [];
    const el = await make({ disabled: true, headerMode: 'selects' }, seen);
    const select = find<HTMLSelectElement>(el, '.myp-year-select')!;
    expect(select.disabled).toBe(true);
    select.value = '2026';
    send(select, new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.viewYear).toBe(2025);
    expect(seen).toEqual([]);
  });

  it('lets Tab and Escape through', async () => {
    const el = await make({ disabled: true });
    const passed: string[] = [];
    pickerCells(el)[0]!.addEventListener('keydown', (event) => passed.push(event.key));
    for (const key of ['Tab', 'Escape', 'a']) {
      send(pickerCells(el)[0]!, new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
    }
    expect(passed).toEqual(['Tab', 'Escape']);
  });

  it('is usable again once enabled', async () => {
    const seen: string[] = [];
    const el = await make({ disabled: true }, seen);
    el.disabled = false;
    await el.updateComplete;
    expect(pickerCells(el)[5]!.disabled).toBe(false);
    pickerCells(el)[5]!.click();
    expect(seen).toContain('war-value-change');
    expect(pickerGrid(el)!.hasAttribute('aria-disabled')).toBe(false);
  });

  it('still takes a value from code', async () => {
    const el = await make({ disabled: true });
    el.value = '2025-03';
    await el.updateComplete;
    expect(el.value).toBe('2025-03');
  });

  it('keeps a disabled popup closed, as before', async () => {
    const el = document.createElement('war-month-year-picker');
    el.disabled = true;
    document.body.append(el);
    await el.updateComplete;
    find<HTMLInputElement>(el, '.myp-input')!.click();
    await el.show();
    expect(find<HTMLInputElement>(el, '.myp-input')!.disabled).toBe(true);
    expect(el.open).toBe(false);
  });
});
