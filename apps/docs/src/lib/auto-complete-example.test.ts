import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/auto-complete/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every WarAutocomplete example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBeGreaterThanOrEqual(50);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field = target.querySelector('war-autocomplete');
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    target.remove();
  }
});
