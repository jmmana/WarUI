import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/pagination/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

it('runs every WarPagination example and its actions with the real element', async () => {
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, {});
      for (const button of target.querySelectorAll('button')) button.click();
      await new Promise((done) => setTimeout(done, 5));
      if (!target.querySelector('war-pagination')?.shadowRoot)
        errors.push(`${example.featureId}: no element`);
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);
