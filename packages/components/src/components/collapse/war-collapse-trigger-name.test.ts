import { afterEach, expect, it } from 'vitest';
import './war-collapse.js';
import type { WarCollapse } from './war-collapse.js';
import { COLLAPSE_LAYOUT_STYLES } from './collapse-styles-layout.js';

afterEach(() => document.body.replaceChildren());

async function mount(init: Partial<WarCollapse> = {}): Promise<WarCollapse> {
  const element = document.createElement('war-collapse') as WarCollapse;
  Object.assign(element, { label: 'Detalles', lang: 'es' }, init);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

it('shows the label in the trigger and leaves the state to aria-expanded', async () => {
  const element = await mount();
  const button = element.triggerButton!;
  const root = element.shadowRoot!;
  expect(button.querySelector('[part=title]')?.textContent.trim()).toBe(
    'Detalles',
  );
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(root.querySelector('#description')?.textContent).toBe('');
  expect(COLLAPSE_LAYOUT_STYLES.cssText).not.toContain('.title,');
});

it('keeps the label as the name when a subtitle is shown', async () => {
  const element = await mount({ subtitle: 'Pedido 7' });
  expect(element.triggerButton?.getAttribute('aria-label')).toBe('Detalles');
});
