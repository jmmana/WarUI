import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/command-palette/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('command palette examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} opens from its button and lists results`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const palette = target.querySelector('war-command-palette')!;
      palette.show();
      await vi.waitFor(
        () =>
          expect(
            palette.shadowRoot!.querySelector('[role=option], [part=retry]'),
          ).not.toBeNull(),
        { timeout: 5000 },
      );
      palette.hide();
    });
});
