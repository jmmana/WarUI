import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/numeric-text-box/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every WarNumericTextBox example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBe(132);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field = target.querySelector('war-numeric-text-box');
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
  }
});
