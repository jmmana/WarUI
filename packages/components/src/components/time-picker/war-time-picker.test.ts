import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarTimePicker } from './war-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(attributes = '') {
  document.body.innerHTML = `<form><war-time-picker name="at" ${attributes}></war-time-picker></form>`;
  const element = document.body.querySelector('war-time-picker')!;
  await element.updateComplete;
  return element;
}
const query = <T extends Element = HTMLElement>(element: WarTimePicker, selector: string) =>
  element.shadowRoot!.querySelector<T & HTMLElement>(selector)!;
const input = (element: WarTimePicker) => query<HTMLInputElement>(element, 'input');
async function type(element: WarTimePicker, text: string) {
  input(element).value = text;
  input(element).dispatchEvent(new Event('change'));
  await element.updateComplete;
}
async function open(element: WarTimePicker) {
  query(element, '[part=toggle]').click();
  await vi.waitFor(() => expect(query(element, '[role=option]')).toBeTruthy());
  await element.updateComplete;
}
async function press(element: WarTimePicker, selector: string, key: string) {
  query(element, selector).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  await element.updateComplete;
}
const spinner = (name: string) => `[role=spinbutton][aria-label="${name}"]`;

describe('war-time-picker', () => {
  it('reads typed times and shows the clock of the locale', async () => {
    const american = await mount('lang="en-US"');
    await type(american, '930p');
    expect(american.value).toBe('21:30');
    expect(input(american).value).toMatch(/^09:30\sPM$/);
    const forced = await mount('lang="en-US" hour-cycle="h23"');
    await type(forced, '9:30 pm');
    expect(input(forced).value).toBe('21:30');
    const colombian = await mount('lang="es-CO" show-seconds');
    await type(colombian, '9:05 p. m.');
    expect(colombian.value).toBe('21:05:00');
  });

  it('checks bad text, limits and the step', async () => {
    const element = await mount('min="08:00" max="18:00" minute-step="15" lang="en-US"');
    await type(element, 'soon');
    expect(element.validity.badInput).toBe(true);
    await type(element, '7:45');
    expect(element.validity.rangeUnderflow).toBe(true);
    await type(element, '18:15');
    expect(element.validity.rangeOverflow).toBe(true);
    await type(element, '9:10');
    expect(element.validity.stepMismatch).toBe(true);
    await type(element, '9:15');
    expect(element.validity.valid).toBe(true);
  });

  it('accepts a range across midnight', async () => {
    const element = await mount('min="22:00" max="02:00" value="00:30"');
    expect(element.validity.valid).toBe(true);
    await type(element, '12:00');
    expect(element.validity.valid).toBe(false);
  });

  it('steps with the spin buttons and keeps them inside the limits', async () => {
    const element = await mount('lang="en-US" value="11:45" min="08:00" max="12:00" minute-step="15"');
    await open(element);
    await press(element, spinner('Minutes'), 'ArrowUp');
    expect(element.value).toBe('12:00');
    await press(element, spinner('Minutes'), 'ArrowUp');
    expect(element.value).toBe('08:00');
    await press(element, spinner('Hours'), 'ArrowUp');
    expect(element.value).toBe('09:00');
    expect(query(element, spinner('Hours')).getAttribute('aria-valuetext')).toBe('09');
  });

  it('chooses from the list with the keyboard and a click', async () => {
    const element = await mount('lang="en-GB" value="09:00"');
    await open(element);
    expect(element.shadowRoot!.querySelectorAll('[role=option]')).toHaveLength(48);
    await press(element, '[role=option][tabindex="0"]', 'ArrowDown');
    await press(element, '[role=option][tabindex="0"]', 'Enter');
    expect(element.value).toBe('09:30');
    expect(element.open).toBe(false);
    await open(element);
    element.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[2]!.click();
    expect(element.value).toBe('01:00');
    element.clear();
    expect(element.value).toBe('');
  });
});
