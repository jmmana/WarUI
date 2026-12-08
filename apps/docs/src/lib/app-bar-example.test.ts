import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/app-bar/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every WarAppBar example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBeGreaterThan(0);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const bar = target.querySelector('war-app-bar');
    expect(bar?.shadowRoot, example.featureId).toBeTruthy();
    target.remove();
  }
});
