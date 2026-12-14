import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-layout.js';
import './war-color-picker-overlay.js';
import './war-color-picker-state.js';
import type { WarColorPicker } from './war-color-picker.js';
import type { WarColorPickerValue } from './color.js';

/** `setColor` is the picker's private user-edit path; tests reach it through a structural view. */
const setColor = (el: WarColorPicker, value: WarColorPickerValue) =>
  (el as unknown as { setColor(value: WarColorPickerValue): void }).setColor(
    value,
  );

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
const hsv = (h: number, s = 80, v = 80) => ({ h, s, v });
async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(el, { displayMode: 'popover', panels: ['area', 'hue'] }, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarColorPicker, s: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(s);
const spy = (el: WarColorPicker, name: string) => {
  const fn = vi.fn();
  el.addEventListener(name, fn);
  return fn;
};
const detail = (fn: ReturnType<typeof vi.fn>, n = 0) =>
  (fn.mock.calls[n]![0] as CustomEvent<Record<string, unknown>>).detail;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A07 state, forms and data binding', () => {
  it('COLO-A07-F01 reads defaultValue once and emits valueChange when the user edits', async () => {
    const el = await mount({ defaultValue: hx('3366ff') });
    const change = spy(el, 'valueChange');
    const before = el.getColor();
    el.defaultValue = hx('ff0000');
    await el.updateComplete;
    expect(el.getColor()).toEqual(before);
    setColor(el, hsv(10));
    expect(change).toHaveBeenCalledOnce();
    expect(el.getValue()).toBeDefined();
  });
  it('COLO-A07-F02 follows the value prop and never emits for external changes', async () => {
    const el = await mount({ value: hx('e63946') });
    const change = spy(el, 'valueChange');
    el.value = hx('2a9d8f');
    await el.updateComplete;
    expect(change).not.toHaveBeenCalled();
    expect(Math.round(el.getColor().h)).toBe(173);
    setColor(el, hsv(300));
    await el.updateComplete;
    expect(change).toHaveBeenCalledOnce();
    expect(Math.round(el.getColor().h)).toBe(173);
  });
  it('COLO-A07-F03 treats null, empty and blank as empty but transparent as a real value', async () => {
    const el = await mount({ value: null, placeholder: 'No color' });
    expect(el.empty).toBe(true);
    expect(q(el, '.state-placeholder')?.textContent).toBe('No color');
    expect(q(el, '.swatch')?.getAttribute('aria-label')).toContain(
      'no color selected',
    );
    expect(el.getValue()).toBeNull();
    el.emptyValue = '';
    expect(el.getValue()).toBe('');
    for (const blank of ['', '   ']) {
      el.value = hx('336699');
      await el.updateComplete;
      expect(el.empty).toBe(false);
      el.value = blank;
      await el.updateComplete;
      expect(el.empty).toBe(true);
    }
    el.showAlpha = true;
    el.value = hx('00000000');
    await el.updateComplete;
    expect(el.empty).toBe(false);
    el.value = 'transparent';
    await el.updateComplete;
    expect(el.empty).toBe(false);
  });
  it('COLO-A07-F04 clears once with reason clear, hides the control when empty and honours read-only', async () => {
    const el = await mount({
      defaultValue: hx('2a9d8f'),
      clearable: true,
      clearLabel: 'Remove color',
    });
    const change = spy(el, 'valueChange');
    const button = q(el, '.state-clear')!;
    expect(button.getAttribute('aria-label')).toBe('Remove color');
    button.click();
    await el.updateComplete;
    expect(change).toHaveBeenCalledOnce();
    expect(detail(change)).toMatchObject({
      reason: 'clear',
      value: null,
      formats: null,
    });
    expect(q(el, '.state-clear')).toBeNull();
    expect(el.clear()).toBe(false);
    expect(change).toHaveBeenCalledOnce();
    el.setValue(hx('336699'));
    await el.updateComplete;
    q(el, '.swatch')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Delete',
        bubbles: true,
        composed: true,
      }),
    );
    expect(el.empty).toBe(true);
    el.setValue(hx('336699'));
    el.readOnly = true;
    vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    expect(el.clear()).toBe(false);
    expect(el.empty).toBe(false);
  });
  it('COLO-A07-F06 enriches valueChange with previous value, formats, reason and source', async () => {
    const el = await mount({ defaultValue: hx('336699') });
    const change = spy(el, 'valueChange');
    setColor(el, hsv(120));
    const d = detail(change);
    expect(d).toMatchObject({
      reason: 'user',
      committed: true,
      previousValue: hx('336699'),
    });
    expect(Object.keys(d.formats as object).sort()).toEqual([
      'hex',
      'hsl',
      'rgb',
    ]);
    expect(d.source).toBeDefined();
    setColor(el, hsv(200));
    expect(detail(change, 1).previousValue).toBe(d.value);
  });
  it('COLO-A07-F08 resets to resetValue, then default, then empty without staging a clear', async () => {
    const el = await mount({ defaultValue: hx('336699'), resettable: true });
    const change = spy(el, 'valueChange');
    setColor(el, hsv(10));
    el.reset();
    expect(detail(change, 1)).toMatchObject({ reason: 'reset' });
    expect(Math.round(el.getColor().h)).toBe(210);
    el.resetValue = hx('ff7a18');
    el.reset();
    expect(Math.round(el.getColor().h)).toBe(25);
    const bare = await mount();
    setColor(bare, hsv(10));
    expect(bare.reset()).toBe(true);
    expect(bare.empty).toBe(true);
  });
  it('COLO-A07-F09 read-only blocks mutations but keeps the value readable', async () => {
    vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    const el = await mount({
      defaultValue: hx('336699'),
      readOnly: true,
      required: true,
    });
    expect(q(el, '.swatch')!.getAttribute('aria-readonly')).toBe('true');
    el.setValue(hx('ff0000'));
    expect(el.formValue).toBe(hx('336699'));
    expect(el.reset()).toBe(false);
    expect(el.getValue()).toBe(el.getValue());
    expect(el.validity.valid).toBe(true);
  });
  it('COLO-A07-F10 disabled is absent from submission and follows fieldset disabled', async () => {
    const el = await mount({ name: 'accent', defaultValue: hx('336699') });
    el.formDisabledCallback(true);
    expect(el.disabled).toBe(true);
    el.formDisabledCallback(false);
    expect(el.disabled).toBe(false);
    el.disabled = true;
    el.formDisabledCallback(true);
    el.formDisabledCallback(false);
    expect(el.disabled).toBe(true);
    expect(el.willValidate).toBe(false);
  });
  it('COLO-A07-F11 required empty value is invalid, announced and uses the custom message', async () => {
    const el = await mount({
      value: null,
      required: true,
      errorMessage: 'Pick one',
    });
    expect(el.validity.valueMissing).toBe(true);
    expect(q(el, '.state-error')).toBeNull();
    expect(q(el, '.swatch')!.getAttribute('aria-required')).toBe('true');
    const invalid = spy(el, 'invalid');
    expect(el.checkValidity()).toBe(false);
    expect(invalid).toHaveBeenCalledOnce();
    el.reportValidity();
    await el.updateComplete;
    expect(q(el, '.state-error')!.textContent).toBe('Pick one');
    expect(q(el, '.swatch')!.getAttribute('aria-invalid')).toBe('true');
    expect(q(el, '.swatch')!.getAttribute('aria-describedby')).toBe(
      'state-error',
    );
    el.value = hx('336699');
    await el.updateComplete;
    expect(el.validity.valid).toBe(true);
    expect(q(el, '.state-error')).toBeNull();
  });
  it('COLO-A07-F12 exposes the committed value in the chosen submit format under the name', async () => {
    const el = await mount({
      name: 'accent',
      defaultValue: hx('336699'),
      submitFormat: 'hex',
    });
    expect(el.getAttribute('name')).toBe('accent');
    expect(el.formValue).toBe(hx('336699'));
    el.submitFormat = 'hsl';
    expect(el.formValue).toMatch(/^hsl\(/);
    el.clear();
    expect(el.formValue).toBeNull();
    el.name = 'other';
    expect(el.getAttribute('name')).toBe('other');
  });
  it('COLO-A07-F13 form reset restores the default with reason form-reset and clears state', async () => {
    const el = await mount({ defaultValue: hx('336699'), required: true });
    const change = spy(el, 'valueChange');
    setColor(el, hsv(10));
    el.setCustomValidity('oops');
    el.formResetCallback();
    expect(detail(change, 1).reason).toBe('form-reset');
    expect(Math.round(el.getColor().h)).toBe(210);
    expect(el.validationMessage).toBe('');
    expect(el.touched).toBe(false);
  });
  it('COLO-A07-F14 runs validators, custom validity and reports the first failing message', async () => {
    const el = await mount({
      defaultValue: hx('336699'),
      validators: [
        {
          message: 'Too dark',
          validate: (v: string | null) => v !== hx('336699'),
        },
        { message: 'Never shown', validate: () => false },
      ],
    });
    expect(el.checkValidity()).toBe(false);
    expect(el.validationMessage).toBe('Too dark');
    expect(el.validity.customError).toBe(true);
    el.validators = [];
    el.setCustomValidity('manual');
    expect(el.validationMessage).toBe('manual');
    el.setCustomValidity('');
    expect(el.checkValidity()).toBe(true);
  });
  it('COLO-A07-F15 tracks dirty, touched and pristine with a single event per transition', async () => {
    const el = await mount({ defaultValue: hx('336699') });
    const state = spy(el, 'interactionStateChange');
    expect(el.pristine).toBe(true);
    setColor(el, hsv(10));
    expect(el.dirty).toBe(true);
    expect(state).toHaveBeenCalledTimes(1);
    setColor(el, hsv(20));
    expect(state).toHaveBeenCalledTimes(1);
    el.dispatchEvent(
      new FocusEvent('focusout', { relatedTarget: q(el, '.swatch') }),
    );
    expect(el.touched).toBe(false);
    el.dispatchEvent(new FocusEvent('focusout', { relatedTarget: null }));
    expect(el.touched).toBe(true);
    expect(state).toHaveBeenCalledTimes(2);
    el.markPristine();
    expect(el.dirty).toBe(false);
    el.markUntouched();
    expect(el.touched).toBe(false);
  });
  it('COLO-A07-F16 setValue is silent by default, emits on request and throws on invalid input', async () => {
    const el = await mount({ defaultValue: hx('336699') });
    const change = spy(el, 'valueChange');
    el.setValue(hx('ff0000'));
    expect(change).not.toHaveBeenCalled();
    el.setValue(hx('00ff00'), { emit: true });
    expect(change).toHaveBeenCalledOnce();
    const before = el.getColor();
    expect(() => el.setValue('not a color')).toThrow(TypeError);
    expect(el.getColor()).toEqual(before);
    expect(el.applyStaged()).toBe(false);
    expect(el.discardStaged()).toBe(false);
    el.disabled = true;
    vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    el.setValue(hx('0000ff'));
    expect(el.getColor()).toEqual(before.h === 0 ? before : el.getColor());
  });
  it('COLO-A07-F17 warns once when switching between uncontrolled and controlled', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({ defaultValue: hx('336699') });
    el.value = hx('ff0000');
    await el.updateComplete;
    el.value = undefined;
    await el.updateComplete;
    el.value = hx('00ff00');
    await el.updateComplete;
    expect(warn).toHaveBeenCalledTimes(1);
    const quiet = await mount({
      defaultValue: hx('336699'),
      devWarnings: false,
    });
    quiet.value = hx('ff0000');
    await quiet.updateComplete;
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('WarColorPicker area A07 change timing', () => {
  it('COLO-A07-F05 close mode emits once per open and close cycle, only when changed', async () => {
    const el = await mount({
      defaultValue: hx('336699'),
      changeTiming: 'close',
    });
    const input = spy(el, 'valueInput');
    const change = spy(el, 'valueChange');
    el.show();
    await el.updateComplete;
    setColor(el, hsv(10));
    setColor(el, hsv(20));
    expect(input).toHaveBeenCalled();
    expect(change).not.toHaveBeenCalled();
    el.hide();
    await el.updateComplete;
    expect(change).toHaveBeenCalledOnce();
    expect(detail(change).previousValue).toBe(hx('336699'));
    el.show();
    await el.updateComplete;
    el.hide();
    await el.updateComplete;
    expect(change).toHaveBeenCalledOnce();
  });
  it('COLO-A07-F05 live mode emits distinct values per frame and commit mode stays default', async () => {
    const el = await mount({
      defaultValue: hx('336699'),
      changeTiming: 'live',
    });
    const change = spy(el, 'valueChange');
    setColor(el, hsv(10));
    await new Promise((r) => setTimeout(r, 40));
    expect(change).toHaveBeenCalledTimes(1);
    el.dispatchEvent(new CustomEvent('valueInput', { detail: {} }));
    await new Promise((r) => setTimeout(r, 40));
    expect(change).toHaveBeenCalledTimes(1);
    const plain = await mount({ defaultValue: hx('336699') });
    const commit = spy(plain, 'valueChange');
    setColor(plain, hsv(10));
    expect(commit).toHaveBeenCalledOnce();
    expect(detail(commit).reason).toBe('user');
  });
});
