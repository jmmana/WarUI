import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  // The Angular example imports the built package.
  ['../examples/scroll-area/*.ts', '!../examples/scroll-area/SCRO-A08-F03.ts'],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('scroll area live examples', () => {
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
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      ':scope > div > button',
    ))
      button.click();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
