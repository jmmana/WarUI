import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  ['../examples/dock/*.ts'],
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
});

it('runs every real WarDockManager example and its actions', async () => {
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    if (!example.sources.html.includes('war-dock-manager')) continue;
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      for (const button of target.querySelectorAll('button')) button.click();
      await new Promise((done) => setTimeout(done, 5));
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);
