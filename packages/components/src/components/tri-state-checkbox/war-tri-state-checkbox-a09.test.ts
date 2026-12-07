import { afterEach, expect, test } from 'vitest';
import { WarTriStateCheckbox } from './war-tri-state-checkbox.js';

afterEach(() => {
  document.body.replaceChildren();
  WarTriStateCheckbox.testMode = false;
});

test('mirrors state onto data-war-* host attributes synchronously after update', async () => {
  const el = document.createElement('war-tri-state-checkbox');
  document.body.append(el);
  await el.updateComplete;
  expect(el.dataset.warState).toBe('unchecked');
  el.setState('indeterminate');
  el.readOnly = true;
  await el.updateComplete;
  expect(el.dataset.warState).toBe('indeterminate');
  expect(el.hasAttribute('data-war-indeterminate')).toBe(true);
  expect(el.hasAttribute('data-war-checked')).toBe(false);
  expect(el.hasAttribute('data-war-readonly')).toBe(true);
  el.disabled = true;
  await el.updateComplete;
  expect(el.hasAttribute('data-war-disabled')).toBe(true);
});

test('testMode collapses the indicator transition to 0ms', async () => {
  WarTriStateCheckbox.testMode = true;
  const el = document.createElement('war-tri-state-checkbox');
  document.body.append(el);
  await el.updateComplete;
  const indicator = el.shadowRoot?.querySelector('[part=indicator]');
  expect(indicator?.getAttribute('style')).toContain('0ms');
});

test('invalid state strings are ignored and aria-checked stays accurate', async () => {
  const el = document.createElement('war-tri-state-checkbox');
  document.body.append(el);
  (el as { state: unknown }).state = 'maybe';
  await el.updateComplete;
  expect(el.getState()).toBe('unchecked');
  expect(el.shadowRoot?.querySelector('button')?.getAttribute('aria-checked')).toBe('false');
});

test('rapid cycling keeps state, aria-checked and data-war-state consistent', async () => {
  const el = document.createElement('war-tri-state-checkbox');
  document.body.append(el);
  let events = 0;
  el.addEventListener('war-change', () => (events += 1));
  const order = ['indeterminate', 'checked', 'unchecked'] as const;
  for (let i = 0; i < 50; i += 1) {
    el.setState(order[i % 3] ?? 'unchecked');
    await el.updateComplete;
    expect(el.dataset.warState).toBe(el.getState());
  }
  expect(events).toBe(50);
});
