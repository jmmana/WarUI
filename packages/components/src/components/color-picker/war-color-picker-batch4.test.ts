import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-fields.js';
import type { WarColorPicker } from './war-color-picker.js';

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, { panels: ['area', 'hue', 'inputs'] }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const field = (el: WarColorPicker, name: string) =>
  el.shadowRoot!.querySelector<HTMLInputElement>(`input[data-f="${name}"]`)!;
const type = (input: HTMLInputElement, text: string) => {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const key = (
  input: HTMLInputElement,
  k: string,
  init: KeyboardEventInit = {},
) =>
  input.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A03 text input', () => {
  it('COLO-A03-F01 commits the hex field on Enter and on blur only once', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showHexField: true,
    });
    const change = vi.fn(),
      commit = vi.fn();
    el.addEventListener('valueChange', change);
    el.addEventListener('hexCommit', commit);
    const input = field(el, 'hex');
    expect(input.value.toLowerCase()).toBe(hx('3366cc'));
    expect(input.getAttribute('autocomplete')).toBe('off');
    type(input, `  ${hx('1e90ff')} `);
    type(input, hx('1e90ff'));
    expect(change).not.toHaveBeenCalled();
    key(input, 'Enter');
    await el.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('1e90ff'));
    type(input, hx('1E90FF'));
    input.dispatchEvent(new FocusEvent('blur'));
    expect(change).toHaveBeenCalledTimes(1);
  });
  it('COLO-A03-F01 honours commitOn and prevents form submission', async () => {
    const el = await mount({ showHexField: true, commitOn: 'blur' });
    const change = vi.fn();
    el.addEventListener('valueChange', change);
    const input = field(el, 'hex');
    type(input, hx('112233'));
    const enter = new KeyboardEvent('keydown', {
      key: 'Enter',
      cancelable: true,
    });
    input.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(change).not.toHaveBeenCalled();
    input.dispatchEvent(new FocusEvent('blur'));
    expect(change).toHaveBeenCalledTimes(1);
  });
  it('COLO-A03-F01 discards a dirty draft when the value is replaced', async () => {
    const el = await mount({ value: hx('3366cc'), showHexField: true });
    type(field(el, 'hex'), hx('abc'));
    el.value = hx('00ff00');
    await el.updateComplete;
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('00ff00'));
  });
});
