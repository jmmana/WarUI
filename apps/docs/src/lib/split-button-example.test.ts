import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/split-button/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every WarSplitButton example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBeGreaterThan(0);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const split = target.querySelector('war-split-button');
    expect(split?.shadowRoot, example.featureId).toBeTruthy();
    target.remove();
  }
});
