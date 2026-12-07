import { afterEach, expect, test } from 'vitest';
import './war-tri-state-checkbox.js';
import type { WarTriStateCheckbox } from './war-tri-state-checkbox.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarTriStateCheckbox> = {}, attrs: Record<string, string> = {}) {
  const el = document.createElement('war-tri-state-checkbox');
  Object.assign(el, props);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  const q = (sel: string) => el.shadowRoot!.querySelector(sel);
  return { el, button: q('button') as HTMLButtonElement, q };
}

test('aria-checked tracks the three states', async () => {
  const { el, button } = await make({ label: 'A' });
  expect(button.getAttribute('aria-checked')).toBe('false');
  el.setState('indeterminate');
  await el.updateComplete;
  expect(button.getAttribute('aria-checked')).toBe('mixed');
});

test('aria-label and aria-labelledby set the accessible name', async () => {
  const { button } = await make({}, { 'aria-label': 'Select all' });
  expect(button.getAttribute('aria-label')).toBe('Select all');
  const t = document.createElement('span');
  t.id = 'lbl';
  t.textContent = 'Linked name';
  document.body.append(t);
  const b = await make({}, { 'aria-labelledby': 'lbl' });
  expect(b.button.getAttribute('aria-label')).toBe('Linked name');
});

test('announces changes politely, with a custom formatter', async () => {
  const { el, q } = await make({ label: 'Access', checkedLabel: 'granted' });
  el.setState('checked');
  await el.updateComplete;
  expect(q('[role=status]')?.textContent).toBe('Access: granted');
  el.announcementFormatter = (s, n) => `${n} is now ${s}`;
  el.setState('unchecked');
  await el.updateComplete;
  expect(q('[role=status]')?.textContent).toBe('Access is now unchecked');
  el.announceChanges = false;
  await el.updateComplete;
  expect(q('[role=status]')).toBeNull();
});

test('state labels, required and invalid are exposed', async () => {
  const { el, button, q } = await make({ label: 'Terms', indeterminateLabel: 'partly', required: true });
  el.setState('indeterminate');
  await el.updateComplete;
  expect(q('.sr-only')?.textContent).toContain('partly');
  expect(button.getAttribute('aria-required')).toBe('true');
  el.invalid = true;
  await el.updateComplete;
  expect(button.getAttribute('aria-invalid')).toBe('true');
  expect(el.hasAttribute('respect-reduced-motion')).toBe(true);
});
