import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/date-pickers';
import { registerMessages } from '../../base/messages.js';
import './full.js';
import type { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(attributes = '', props: Partial<WarDatePicker> = {}) {
  document.body.innerHTML = `<form><war-date-picker name="when" ${attributes}></war-date-picker></form>`;
  const element = document.body.querySelector('war-date-picker')!;
  Object.assign(element, props);
  await element.updateComplete;
  return element;
}
const query = <T extends Element = HTMLElement>(element: WarDatePicker, selector: string) =>
  element.shadowRoot!.querySelector<T & HTMLElement>(selector)!;
const input = (element: WarDatePicker) => query<HTMLInputElement>(element, 'input');
async function type(element: WarDatePicker, text: string) {
  input(element).value = text;
  input(element).dispatchEvent(new Event('change'));
  await element.updateComplete;
}
const day = (element: WarDatePicker, date: string) => query(element, `[data-date="${date}"]`);
async function open(element: WarDatePicker) {
  query(element, '[part=toggle]').click();
  await vi.waitFor(() => expect(day(element, element.value || element.min) ?? query(element, '[data-date]')).toBeTruthy());
  await element.updateComplete;
}
async function press(element: WarDatePicker, key: string, init: KeyboardEventInit = {}) {
  const current = query(element, '[data-date][tabindex="0"]');
  current.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
  await element.updateComplete;
  return query(element, '[data-date][tabindex="0"]').getAttribute('data-date');
}

describe('war-date-picker', () => {
  it('reads typed text in the order of es-CO and en-US', async () => {
    const colombian = await mount('lang="es-CO"');
    await type(colombian, '5/3/2024');
    expect(colombian.value).toBe('2024-03-05');
    expect(input(colombian).value).toBe('05/03/2024');
    const american = await mount('lang="en-US"');
    await type(american, '5/3/2024');
    expect(american.value).toBe('2024-05-03');
  });

  it('accepts a value set before the element is defined and follows the form', async () => {
    const element = await mount('value="2024-02-29" lang="en-US"');
    expect(input(element).value).toBe('02/29/2024');
    expect(element.validity.valid).toBe(true);
    await type(element, '3/1/2024');
    expect(element.value).toBe('2024-03-01');
    element.formResetCallback();
    await element.updateComplete;
    expect(element.value).toBe('2024-02-29');
  });

  it('reports required, bad text, limits and disabled dates', async () => {
    const element = await mount('required lang="en-US" min="2024-01-10" max="2024-12-20"');
    expect(element.validity.valueMissing).toBe(true);
    await type(element, '2/30/2024');
    expect(element.value).toBe('');
    expect(input(element).value).toBe('2/30/2024');
    expect(element.validity.badInput).toBe(true);
    expect(query(element, '[part=message]').textContent).toContain('12/31');
    await type(element, '1/9/2024');
    expect(element.validity.rangeUnderflow).toBe(true);
    await type(element, '12/21/2024');
    expect(element.validity.rangeOverflow).toBe(true);
    element.disabledDates = ['2024-03-05'];
    await type(element, '3/5/2024');
    expect(element.validity.customError).toBe(true);
    element.disabledDates = [];
    element.isDateDisabled = (date) => date.endsWith('-06');
    await type(element, '3/6/2024');
    expect(element.validity.customError).toBe(true);
    await type(element, '3/7/2024');
    expect(element.validity.valid).toBe(true);
  });

  it('lets the application keep control of the value', async () => {
    const element = await mount('value="2024-03-05" lang="en-US"');
    const changed = vi.fn();
    element.addEventListener('war-change', changed);
    element.addEventListener('war-before-change', (event) => event.preventDefault(), { once: true });
    await type(element, '3/9/2024');
    expect(element.value).toBe('2024-03-05');
    expect(input(element).value).toBe('03/05/2024');
    expect(changed).not.toHaveBeenCalled();
    await type(element, '3/9/2024');
    expect(changed).toHaveBeenCalledOnce();
  });

  it('does not change or open when read-only or disabled', async () => {
    const element = await mount('readonly value="2024-03-05"');
    expect(input(element).readOnly).toBe(true);
    expect(query<HTMLButtonElement>(element, '[part=toggle]').disabled).toBe(true);
    element.clear();
    expect(element.value).toBe('2024-03-05');
    element.readonly = false;
    element.disabled = true;
    await element.show();
    expect(element.open).toBe(false);
  });

  it('moves through the grid with the keyboard across month and year limits', async () => {
    const element = await mount('value="2024-12-31" lang="en-US"');
    await open(element);
    expect(await press(element, 'ArrowRight')).toBe('2025-01-01');
    expect(await press(element, 'ArrowLeft')).toBe('2024-12-31');
    expect(await press(element, 'PageDown')).toBe('2025-01-31');
    expect(await press(element, 'PageDown')).toBe('2025-02-28');
    expect(await press(element, 'PageUp', { shiftKey: true })).toBe('2024-02-28');
    expect(await press(element, 'ArrowRight')).toBe('2024-02-29');
    expect(await press(element, 'Home')).toBe('2024-02-25');
    expect(await press(element, 'End')).toBe('2024-03-02');
    query(element, '[data-date][tabindex="0"]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await element.updateComplete;
    expect(element.value).toBe('2024-03-02');
    expect(element.open).toBe(false);
  });

  it('starts the week by locale and keeps the keyboard inside the limits', async () => {
    const element = await mount('value="2024-03-05" lang="en-US" min="2024-03-04" max="2024-03-06"');
    await open(element);
    expect(query(element, 'th').getAttribute('abbr')).toBe('Sunday');
    expect(day(element, '2024-03-03').getAttribute('aria-disabled')).toBe('true');
    expect(await press(element, 'PageUp')).toBe('2024-03-04');
    expect(query<HTMLButtonElement>(element, '[part=previous]').disabled).toBe(true);
    element.firstDayOfWeek = 1;
    await element.updateComplete;
    expect(query(element, 'th').getAttribute('abbr')).toBe('Monday');
  });

  it('chooses with a click, clears, and closes on Escape', async () => {
    const element = await mount('value="2024-03-05"');
    const toggled = vi.fn();
    element.addEventListener('war-open-change', toggled);
    await open(element);
    day(element, '2024-03-08').click();
    await element.updateComplete;
    expect(element.value).toBe('2024-03-08');
    await open(element);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await element.updateComplete;
    expect(element.open).toBe(false);
    expect(toggled.mock.calls.length).toBeGreaterThanOrEqual(4);
    await open(element);
    query(element, '[part=clear]').click();
    expect(element.value).toBe('');
  });

  it('speaks Spanish', async () => {
    registerMessages('date-pickers', 'es', es);
    const element = await mount('lang="es-CO" required');
    expect(input(element).getAttribute('aria-label')).toBe('Fecha');
    expect(input(element).placeholder).toBe('dd/mm/aaaa');
    expect(element.validationMessage).toBe('Complete este campo.');
  });
});
