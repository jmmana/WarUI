import { afterEach, describe, expect, test, vi } from 'vitest';
// One action imports the whole library: load it here, outside any test timeout.
import '@warlockcode/warui';
import type { Example } from './examples.js';
import { demoActions } from './kit-example.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/org-chart/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('org-chart live examples', () => {
  test.each(
    Object.values(modules).map(
      (module) => [module.default.featureId, module.default] as const,
    ),
  )('%s renders the real element', async (_, example) => {
    const error = vi.spyOn(console, 'error');
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(
      target,
      Object.fromEntries(example.controls.map((c) => [c.name, c.default!])),
    );
    expect(target.querySelector(example.element!)).not.toBeNull();
    const buttons = [
      ...target.querySelectorAll<HTMLButtonElement>(':scope > div > button'),
    ];
    for (const button of buttons) button.click();
    // An action may still be importing code when the test file ends.
    await Promise.all(buttons.map((button) => demoActions.get(button)));
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
