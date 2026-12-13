import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/accordion/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
});

it('renders every WarAccordion example with its default controls and runs its buttons without errors', async () => {
  const errors: string[] = [];
  const entries = Object.values(modules);
  expect(entries.length).toBeGreaterThanOrEqual(269);
  for (const { default: example } of entries) {
    const target = document.body.appendChild(document.createElement('div'));
    const values = Object.fromEntries(
      example.controls.map((control) => [control.name, control.default]),
    );
    try {
      await example.render(target, values);
      for (const button of target.querySelectorAll('button')) button.click();
      await vi.waitFor(() => expect(target.isConnected).toBe(true));
      await new Promise((resolve) => setTimeout(resolve, 0));
    } catch (error) {
      errors.push(
        `${example.featureId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);
