import { afterEach, describe, expect, it } from 'vitest';
import {
  makeRange,
  settleRange,
  thumbsOf,
} from './__fixtures__/range-slider-test-kit.js';

afterEach(() => document.body.replaceChildren());

const count = (el: HTMLElement, selector: string) =>
  el.shadowRoot!.querySelectorAll(selector).length;

describe('war-range-slider tools', () => {
  it('shows text inputs that change the value', async () => {
    const el = await makeRange({ value: '20,80' }, { inputs: true });
    const inputs = el.shadowRoot!.querySelectorAll<HTMLInputElement>(
      'input[part="input"]',
    );
    expect(inputs).toHaveLength(2);
    inputs[0]!.value = '35';
    inputs[0]!.dispatchEvent(new Event('change', { bubbles: true }));
    await settleRange(el);
    expect(el.getState().raw[0]).toBe(35);
  });

  it('nudges thumbs with the keyboard alternatives', async () => {
    const el = await makeRange(
      { value: '20,80' },
      { keyboardAlternatives: true },
    );
    const buttons = el.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '.tools button',
    );
    buttons[1]!.click();
    await settleRange(el);
    expect(el.getState().raw[0]).toBe(21);
    buttons[0]!.click();
    await settleRange(el);
    expect(el.getState().raw[0]).toBe(20);
  });

  it('applies a preset and marks it pressed', async () => {
    const el = await makeRange(
      { value: '20,80' },
      {
        presets: [
          { label: 'Low', value: [0, 30] },
          { label: 'High', value: [70, 100] },
        ],
      },
    );
    const buttons = el.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '[part="presets"] button',
    );
    expect(buttons).toHaveLength(2);
    buttons[1]!.click();
    await settleRange(el);
    expect(el.getState().raw).toEqual([70, 100]);
    expect(
      el.shadowRoot!.querySelectorAll('[part="presets"] button')[1]!.getAttribute(
        'aria-pressed',
      ),
    ).toBe('true');
  });

  it('shows a chip for a changed value and resets with it', async () => {
    const el = await makeRange(
      { value: '20,80' },
      { chip: true, defaultValue: [0, 100], label: 'Price' },
    );
    const chip = el.shadowRoot!.querySelector<HTMLButtonElement>('[part="chip"]')!;
    expect(chip.textContent).toContain('Price');
    chip.click();
    await settleRange(el);
    expect(el.getState().raw).toEqual([0, 100]);
    expect(count(el, '[part="chip"]')).toBe(0);
  });

  it('shows reset, clear and apply buttons', async () => {
    const el = await makeRange(
      { value: '20,80' },
      {
        resetButton: true,
        clearButton: true,
        apply: true,
        defaultValue: [0, 100],
      },
    );
    const buttons = el.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '[part="actions"] button',
    );
    expect(buttons).toHaveLength(3);
    buttons[0]!.click();
    await settleRange(el);
    expect(el.getState().raw).toEqual([0, 100]);
    buttons[2]!.click();
    await settleRange(el);
  });

  it('shows the zoom buttons for the brush and a result count', async () => {
    const el = await makeRange(
      { value: '20,80' },
      { brush: true, count: (from: number, to: number) => to - from },
    );
    const buttons = el.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '.tools button',
    );
    buttons[0]!.click();
    buttons[1]!.click();
    expect(el.shadowRoot!.textContent).toContain('60');
  });

  it('disables the tools while disabled', async () => {
    const el = await makeRange(
      { value: '20,80' },
      { resetButton: true, disabled: true },
    );
    expect(
      el.shadowRoot!.querySelector<HTMLButtonElement>('[part="actions"] button')!
        .disabled,
    ).toBe(true);
    expect(thumbsOf(el)).toHaveLength(2);
  });
});

describe('war-range-slider histogram and form', () => {
  it('draws a histogram from counts or from raw data', async () => {
    const counts = await makeRange({ value: '20,80' }, { histogram: [1, 4, 2, 8] });
    expect(count(counts, '.histogram span')).toBe(4);
    const data = await makeRange(
      { value: '20,80' },
      { data: [5, 15, 25, 35, 45, 55, 65, 75, 85, 95], bins: 5 },
    );
    expect(count(data, '.histogram span')).toBe(5);
  });

  it('resets and disables through the form callbacks', async () => {
    const el = await makeRange({ value: '20,80', 'default-value': '10,90' });
    el.setRange(30, 40);
    el.formResetCallback();
    expect(el.getState().raw).toEqual([10, 90]);
    el.formDisabledCallback(true);
    await settleRange(el);
    expect(el.form).toBeNull();
  });

  it('restores a saved state', async () => {
    const el = await makeRange({ value: '20,80' });
    el.formStateRestoreCallback('[25,75]');
    await settleRange(el);
    expect(el.getState().raw).toEqual([25, 75]);
  });

  it('reports validity for a required range with an error', async () => {
    const el = await makeRange(
      { value: '20,80' },
      { validators: [() => 'Too wide'] },
    );
    expect(el.checkValidity()).toBe(false);
    expect(el.reportValidity()).toBe(false);
    expect(el.errors).toContain('Too wide');
  });
});
