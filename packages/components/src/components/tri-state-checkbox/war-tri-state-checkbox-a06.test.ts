import { afterEach, expect, test } from 'vitest';
import './war-tri-state-checkbox.js';
import type { WarTriStateCheckbox } from './war-tri-state-checkbox.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarTriStateCheckbox> = {}) {
  const el = document.createElement('war-tri-state-checkbox');
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  const q = (sel: string) => el.shadowRoot!.querySelector(sel);
  return { el, q };
}

test('theme, density, variant and label position reflect to attributes', async () => {
  const { el } = await make({ theme: 'dark', density: 'compact', variant: 'accent', labelPosition: 'start' });
  expect(el.getAttribute('theme')).toBe('dark');
  expect(el.getAttribute('density')).toBe('compact');
  expect(el.getAttribute('variant')).toBe('accent');
  expect(el.getAttribute('label-position')).toBe('start');
});

test('exposes base, box, indicator, label, description and error parts', async () => {
  const { el, q } = await make({ label: 'L', description: 'D', required: true });
  el.reportValidity();
  await el.updateComplete;
  for (const part of ['base', 'box', 'indicator', 'label', 'description', 'error'])
    expect(q(`[part="${part}"]`), part).not.toBeNull();
});

test('custom icons and slots replace the default glyphs', async () => {
  const { el, q } = await make({ checkedIcon: 'Y', indeterminateIcon: 'M' });
  el.setState('checked');
  await el.updateComplete;
  expect(q('[part=indicator]')?.textContent).toBe('Y');
  expect(q('slot[name=checked-icon]')).not.toBeNull();
  el.setState('indeterminate');
  await el.updateComplete;
  expect(q('slot[name=indeterminate-icon]')?.textContent).toBe('M');
});

test('light-DOM label, description and error slots', async () => {
  const { el, q } = await make({ required: true });
  const d = document.createElement('span');
  d.slot = 'description';
  d.textContent = 'Slotted';
  el.append(d);
  el.reportValidity();
  await el.updateComplete;
  expect(q('slot[name=description]')).not.toBeNull();
  expect(q('slot[name=error]')).not.toBeNull();
  expect(q('slot:not([name])')).not.toBeNull();
});
