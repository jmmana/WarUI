import { afterEach, expect, test } from 'vitest';
import './war-tri-state-checkbox.js';
import { applyCheckboxStates } from './tri-state-group.js';
import type { WarTriStateCheckbox } from './war-tri-state-checkbox.js';

afterEach(() => document.body.replaceChildren());

async function make(): Promise<{ el: WarTriStateCheckbox; button: HTMLButtonElement }> {
  const el = document.createElement('war-tri-state-checkbox');
  document.body.append(el);
  await el.updateComplete;
  return { el, button: el.shadowRoot!.querySelector('button')! };
}

test('shift-click steps backward and history is tracked', async () => {
  const { el, button } = await make();
  el.trackHistory = true;
  button.click();
  expect(el.getState()).toBe('indeterminate');
  button.dispatchEvent(new MouseEvent('click', { shiftKey: true, bubbles: true }));
  expect(el.getState()).toBe('unchecked');
  expect(el.getStateHistory()).toHaveLength(2);
  el.clearStateHistory();
  expect(el.getStateHistory()).toHaveLength(0);
});

test('state badge, animation and focus helpers', async () => {
  const { el } = await make();
  el.showStateBadge = true;
  el.animated = false;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=badge]')?.textContent).toBe('unchecked');
  expect(el.shadowRoot!.querySelector<HTMLElement>('[part=indicator]')!.style.transition).toContain('0ms');
  el.focus();
  expect(el.shadowRoot!.activeElement?.getAttribute('part')).toBe('control');
  el.blur();
});

test('read-only blocks edits; applyCheckboxStates maps by name', async () => {
  const { el, button } = await make();
  el.readOnly = true;
  button.click();
  expect(el.getState()).toBe('unchecked');
  el.readOnly = false;
  el.name = 'a';
  expect(applyCheckboxStates([el], { a: 'checked' })).toBe(1);
  expect(el.getState()).toBe('checked');
});
