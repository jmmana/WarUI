import { afterEach, expect, test } from 'vitest';
import {
  WarTriStateCheckbox,
  registerWarTriStateCheckbox,
} from './war-tri-state-checkbox.js';

afterEach(() => document.body.replaceChildren());

test('registerWarTriStateCheckbox returns the default tag and is idempotent', () => {
  expect(registerWarTriStateCheckbox()).toBe('war-tri-state-checkbox');
  expect(registerWarTriStateCheckbox()).toBe('war-tri-state-checkbox');
  expect(customElements.get('war-tri-state-checkbox')).toBe(WarTriStateCheckbox);
});

test('registers under a custom prefix in a separate registry', () => {
  const defined = new Map<string, CustomElementConstructor>();
  const registry = {
    get: (name: string) => defined.get(name),
    define: (name: string, ctor: CustomElementConstructor) => void defined.set(name, ctor),
  } as unknown as CustomElementRegistry;
  expect(registerWarTriStateCheckbox({ prefix: 'acme', registry })).toBe('acme-tri-state-checkbox');
  expect(defined.get('acme-tri-state-checkbox')).toBe(WarTriStateCheckbox);
});

test('participates in a native form, resets and follows fieldset disabled', async () => {
  const form = document.createElement('form');
  const el = document.createElement('war-tri-state-checkbox');
  el.name = 'access';
  form.append(el);
  document.body.append(form);
  await el.updateComplete;
  el.setState('checked');
  await el.updateComplete;
  expect(el.getSerializedValue()).toBe('checked');
  el.formResetCallback(); // happy-dom does not call it on form.reset()
  expect(el.getState()).toBe('unchecked');
  el.formDisabledCallback(true);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('button')!.disabled).toBe(true);
});

test('works after adoption into another document', async () => {
  const other = document.implementation.createHTMLDocument('frame');
  const el = document.createElement('war-tri-state-checkbox');
  document.body.append(el);
  await el.updateComplete;
  other.body.append(other.adoptNode(el));
  expect(el.ownerDocument).toBe(other);
  el.setState('indeterminate');
  expect(el.getState()).toBe('indeterminate');
});
