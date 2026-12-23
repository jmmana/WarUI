import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';
import { demoActions } from './kit-example.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/in-place-editor/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

it('runs every WarInPlaceEditor example and its actions with the real element', async () => {
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      const buttons = [...target.querySelectorAll('button')];
      for (const button of buttons) button.click();
      // Actions still running after the test file ends would hit a closed DOM.
      await Promise.all(buttons.map((button) => demoActions.get(button)));
      await new Promise((done) => setTimeout(done, 5));
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);
