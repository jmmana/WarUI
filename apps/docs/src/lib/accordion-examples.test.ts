import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/accordion/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
});

const examples = Object.values(modules).map((module) => module.default);

it('has every WarAccordion example', () => {
  expect(examples.length).toBeGreaterThanOrEqual(269);
});

// One test per example keeps each run short and names a failure.
it.each(examples.map((example) => [example.featureId, example] as const))(
  '%s renders with its default controls and runs its buttons without errors',
  async (_id, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    const values = Object.fromEntries(
      example.controls.map((control) => [control.name, control.default]),
    );
    await example.render(target, values);
    for (const button of target.querySelectorAll('button')) button.click();
    await vi.waitFor(() => expect(target.isConnected).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 0));
    target.remove();
  },
);
