import { afterEach, expect, test, vi } from 'vitest';
import { labelWithinShadowRoot } from './aria.js';
import { FormAssociatedMixin } from './form-associated.js';
import { defineWarElement } from './registration.js';
import { WarElement } from './war-element.js';

class EventFixture extends WarElement {
  send(cancelable = false): boolean {
    return this.emit('change', { value: 7 }, { cancelable });
  }

  track(dispose: () => void): void {
    this.disposables.add(dispose);
  }
}

const setFormValue = vi.fn();
const setValidity = vi.fn();

class FormFixture extends FormAssociatedMixin(WarElement) {
  override attachInternals(): ElementInternals {
    return Object.assign(Object.create(null) as ElementInternals, {
      setFormValue,
      setValidity,
      form: null,
      labels: document.querySelectorAll('label'),
    });
  }
}

defineWarElement('event-fixture', EventFixture);
defineWarElement('form-fixture', FormFixture);

afterEach(() => {
  document.body.replaceChildren();
  vi.clearAllMocks();
});

test('dispatches typed events and supports cancellation', () => {
  const element = new EventFixture();
  document.body.append(element);
  const listener = vi.fn((event: Event) => event.preventDefault());
  document.body.addEventListener('war-change', listener, { once: true });
  expect(element.send(true)).toBe(false);
  expect(listener).toHaveBeenCalledWith(
    expect.objectContaining({
      detail: { value: 7 },
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  expect(element.send()).toBe(true);
});

test('cleans up on disconnect and supports repeated registration', () => {
  const element = new EventFixture();
  const dispose = vi.fn();
  element.track(dispose);
  document.body.append(element);
  element.remove();
  document.body.append(element);
  element.remove();
  expect(dispose).toHaveBeenCalledTimes(1);
  expect(defineWarElement('event-fixture', EventFixture)).toBe(
    'war-event-fixture',
  );
});

test('submits the live value and resets to its declared default', async () => {
  const element = new FormFixture();
  element.setAttribute('value', 'default');
  document.body.append(element);
  await element.updateComplete;
  expect(setFormValue).toHaveBeenLastCalledWith('default');
  element.value = 'selected';
  expect(setFormValue).toHaveBeenLastCalledWith('selected');
  element.formResetCallback();
  expect(element.value).toBe('default');
  expect(setFormValue).toHaveBeenLastCalledWith('default');
  element.formStateRestoreCallback('restored', 'restore');
  expect(setFormValue).toHaveBeenLastCalledWith('restored');
});

test('respects fieldset and control disabled state and delegates validity', async () => {
  const element = new FormFixture();
  document.body.append(element);
  await element.updateComplete;
  element.value = 'entry';
  element.formDisabledCallback(true);
  expect(element.effectivelyDisabled).toBe(true);
  expect(setFormValue).toHaveBeenLastCalledWith(null);
  element.formDisabledCallback(false);
  expect(setFormValue).toHaveBeenLastCalledWith('entry');
  element.disabled = true;
  await element.updateComplete;
  expect(setFormValue).toHaveBeenLastCalledWith(null);
  element.setValidity({ valueMissing: true }, 'Provide a value');
  expect(setValidity).toHaveBeenCalledWith(
    { valueMissing: true },
    'Provide a value',
    undefined,
  );
});

test('allows ARIA label references only within the target shadow root', () => {
  const root = document.createElement('div').attachShadow({ mode: 'open' });
  const label = document.createElement('label');
  label.id = 'label';
  const button = document.createElement('button');
  root.append(label, button);
  labelWithinShadowRoot(button, [label]);
  expect(button.getAttribute('aria-labelledby')).toBe('label');
  label.remove();
  expect(() => labelWithinShadowRoot(button, [label])).toThrow(TypeError);
});
