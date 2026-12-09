import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/combo-box/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every WarComboBox example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBeGreaterThanOrEqual(232);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field =
      target.querySelector('war-combo-box') ??
      [...target.querySelectorAll('div')]
        .map((host) => host.shadowRoot?.querySelector('war-combo-box'))
        .find(Boolean);
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    target.remove();
  }
});
