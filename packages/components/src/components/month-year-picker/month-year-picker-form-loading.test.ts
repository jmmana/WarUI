import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import './full.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import { pickerCells, pickerInput } from './month-year-picker-testkit.js';

async function make(props: Partial<WarMonthYearPicker> = {}): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.viewYear = 2025;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const wait = (ms = 0): Promise<void> => new Promise((done) => setTimeout(done, ms));

async function typeText(el: WarMonthYearPicker, text: string): Promise<void> {
  const input = pickerInput(el)!;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  delete (HTMLElement.prototype as { attachInternals?: unknown }).attachInternals;
});

describe('WarMonthYearPicker reasons, form and loading', () => {
  it('says read-only when a reason of its own does not', async () => {
    const reasonOf = async (reason: string | undefined, word?: string): Promise<string> => {
      const el = await make({
        inline: true,
        isMonthReadOnly: ({ month }) => (month === 1 ? { readOnly: true, reason } : false),
        localeText: word ? { readOnly: word } : null,
      });
      const id = pickerCells(el)[0]!.getAttribute('aria-describedby')!;
      return el.shadowRoot!.getElementById(id)!.textContent.trim();
    };
    expect(await reasonOf('Already invoiced')).toBe('Read-only. Already invoiced');
    expect(await reasonOf(undefined, 'Solo lectura')).toBe('Solo lectura');
    expect(await reasonOf('Facturado', 'Solo lectura')).toBe('Solo lectura. Facturado');
  });

  it('keeps the form disabled state apart from the disabled property', async () => {
    const el = await make({ editable: true });
    el.formDisabledCallback(true);
    await el.updateComplete;
    expect(el.hasAttribute('disabled')).toBe(false);
    expect(pickerInput(el)!.disabled).toBe(true);
    el.formDisabledCallback(false);
    await el.updateComplete;
    expect(pickerInput(el)!.disabled).toBe(false);
  });

  it('checks a month typed while loading once loading ends', async () => {
    let finish: (months: number[]) => void = () => {};
    const el = await make({
      editable: true,
      loadAvailability: () => new Promise<number[]>((resolve) => (finish = resolve)),
    });
    el.show();
    await el.updateComplete;
    await typeText(el, 'March 2025');
    expect(pickerInput(el)!.getAttribute('aria-invalid')).toBe('true');
    finish([]);
    await wait(5);
    await el.updateComplete;
    expect(el.getValue()?.key).toBe('2025-03');
    expect(pickerInput(el)!.getAttribute('aria-invalid')).toBe('false');
  });

  it('gives its value to a form it is moved into after the first draw', async () => {
    const setFormValue = vi.fn();
    const internals = { form: null as HTMLFormElement | null, setFormValue, setValidity: vi.fn() };
    Object.defineProperty(HTMLElement.prototype, 'attachInternals', {
      configurable: true,
      value: () => internals,
    });
    const el = await make({ name: 'period', value: '2025-04' });
    expect(setFormValue).not.toHaveBeenCalled();
    internals.form = document.createElement('form');
    el.formAssociatedCallback();
    await el.updateComplete;
    expect(setFormValue).toHaveBeenLastCalledWith('2025-04');
  });

  it('reads the availability error when the grid does not announce', async () => {
    const el = await make({
      inline: true,
      announceNavigation: false,
      loadAvailability: () => Promise.reject(new Error('Offline')),
    });
    await wait(5);
    await el.updateComplete;
    const error = el.shadowRoot!.querySelector('.myp-availability-error')!;
    expect(error.parentElement!.getAttribute('role')).toBe('status');
  });
});
