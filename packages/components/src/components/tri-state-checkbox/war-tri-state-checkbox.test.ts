import { afterEach, expect, test, vi } from 'vitest';
import {
  WarTriStateCheckbox,
  type WarTriStateChangeDetail,
} from './war-tri-state-checkbox.js';

async function mount(options: Partial<WarTriStateCheckbox> = {}) {
  const control = new WarTriStateCheckbox();
  Object.assign(control, options);
  document.body.append(control);
  await control.updateComplete;
  return { control, button: control.shadowRoot!.querySelector('button')! };
}
afterEach(() => document.body.replaceChildren());

test('TRIS-A01-F01 F04 F07 keeps visual, semantic and boolean state aligned', async () => {
  const { control, button } = await mount();
  control.setAttribute('state', 'indeterminate');
  await control.updateComplete;
  expect(control.getState()).toBe('indeterminate');
  expect(control.indeterminate).toBe(true);
  expect(control.isIndeterminate()).toBe(true);
  expect(control.checked).toBe(false);
  expect(button.getAttribute('aria-checked')).toBe('mixed');
  expect(button.querySelector('[part="indicator"]')?.textContent).toBe('−');
  control.setState('checked');
  await control.updateComplete;
  expect(control.indeterminate).toBe(false);
  expect(control.isChecked()).toBe(true);
  expect(button.getAttribute('aria-checked')).toBe('true');
  control.state = 'unchecked';
  await control.updateComplete;
  expect(control.isUnchecked()).toBe(true);
  expect(button.getAttribute('aria-checked')).toBe('false');
  control.indeterminate = true;
  await control.updateComplete;
  expect(control.getState()).toBe('indeterminate');
});

test('TRIS-A01-F02 F03 cycles without remounting and keeps controlled state authoritative', async () => {
  const { control, button } = await mount({
    defaultState: 'checked',
    cycleOrder: ['unchecked', 'checked'],
  });
  expect(control.getState()).toBe('checked');
  button.click();
  expect(control.getState()).toBe('unchecked');
  control.state = 'checked';
  button.click();
  expect(control.getState()).toBe('checked');
  control.state = undefined;
  control.cycleOrder = [];
  button.click();
  button.click();
  expect(control.getState()).toBe('indeterminate');
  await control.updateComplete;
  expect(control.shadowRoot!.querySelector('button')).toBe(button);
});

test('TRIS-A01-F05 F06 F08 reports source and mapped value and skips indeterminate when configured', async () => {
  const { control, button } = await mount({
    defaultState: 'indeterminate',
    skipIndeterminateOnClick: true,
    indeterminateTargetState: 'unchecked',
    uncheckedValue: 'NONE',
  });
  const inputs: WarTriStateChangeDetail[] = [];
  const changes: WarTriStateChangeDetail[] = [];
  control.addEventListener('war-input', (event) =>
    inputs.push((event as CustomEvent<WarTriStateChangeDetail>).detail),
  );
  control.addEventListener('war-change', (event) =>
    changes.push((event as CustomEvent<WarTriStateChangeDetail>).detail),
  );
  button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
  expect(changes[0]).toEqual({
    state: 'unchecked',
    previousState: 'indeterminate',
    indeterminate: false,
    checked: false,
    value: 'NONE',
    source: 'pointer',
  });
  expect(inputs).toEqual(changes);
  expect(control.value).toBe('NONE');
  control.setState('unchecked');
  expect(changes).toHaveLength(1);
  button.click();
  expect(changes[1]?.source).toBe('keyboard');
  expect(control.value).toBe('indeterminate');
});

test('TRIS-A01-F09 F12 resets to default or explicit state and clears dirty, touched and invalid flags', async () => {
  const { control, button } = await mount({ defaultState: 'indeterminate' });
  expect(control.dirty).toBe(false);
  button.click();
  button.dispatchEvent(new FocusEvent('blur'));
  control.invalid = true;
  expect(control.dirty).toBe(true);
  expect(control.touched).toBe(true);
  control.formResetCallback();
  await control.updateComplete;
  expect(control.getState()).toBe('indeterminate');
  expect(button.getAttribute('aria-invalid')).toBe('false');
  expect(control.dirty).toBe(false);
  expect(control.touched).toBe(false);
  control.reset('checked');
  expect(control.checked).toBe(true);
  control.markAsTouched();
  expect(control.touched).toBe(true);
});

test.each(['war-input', 'war-change'])(
  'TRIS-A01-F10 cancellation of %s prevents rendering a new state',
  async (eventName) => {
    const { control, button } = await mount();
    const handler = vi.fn((event: Event) => event.preventDefault());
    control.addEventListener(eventName, handler);
    button.click();
    await control.updateComplete;
    expect(handler.mock.calls[0]?.[0].cancelable).toBe(true);
    expect(control.getState()).toBe('unchecked');
    expect(button.getAttribute('aria-checked')).toBe('false');
    expect(control.dirty).toBe(false);
  },
);

test('TRIS-A01-F11 steps in both directions and respects disabled and read-only', async () => {
  const { control } = await mount();
  control.toggle();
  expect(control.isIndeterminate()).toBe(true);
  control.stepPrev();
  expect(control.isUnchecked()).toBe(true);
  control.stepPrev();
  expect(control.isChecked()).toBe(true);
  control.readOnly = true;
  control.stepNext();
  expect(control.isChecked()).toBe(true);
  control.readOnly = false;
  control.disabled = true;
  control.stepNext();
  expect(control.isChecked()).toBe(true);
});
