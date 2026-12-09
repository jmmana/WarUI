// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  // The Angular wrapper needs its ng-packagr build; the docs build covers it.
  [
    '../examples/image-comparer/*.ts',
    '!../examples/image-comparer/IMAGE-A10-F03.ts',
  ],
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

it('runs every WarImageComparer example and its actions with the real element', async () => {
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      expect(
        target.querySelector('war-image-comparer, .kit-stage'),
      ).toBeDefined();
      for (const button of target.querySelectorAll('button')) button.click();
      await new Promise((done) => setTimeout(done, 5));
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);
