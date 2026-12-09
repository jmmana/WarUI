import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/heatmap/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('heatmap live examples', () => {
  test.each(
    Object.values(modules).map(
      (module) => [module.default.featureId, module.default] as const,
    ),
  )(
    '%s renders the real element',
    async (_, example) => {
      const error = vi.spyOn(console, 'error');
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(
        target,
        Object.fromEntries(example.controls.map((c) => [c.name, c.default!])),
      );
      expect(target.querySelector(example.element!)).not.toBeNull();
      for (const button of target.querySelectorAll<HTMLButtonElement>(
        ':scope > div > button',
      ))
        button.click();
      expect(error).not.toHaveBeenCalled();
      error.mockRestore();
      // HEAT-A11-F02 draws ten thousand cells: about 10 s on a fast machine and
      // more than the default 30 s on a busy CI host.
    },
    120_000,
  );
});
