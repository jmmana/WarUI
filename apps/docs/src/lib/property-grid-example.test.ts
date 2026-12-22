import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/property-grid/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('property grid examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} shows its rows`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const grid = target.querySelector('war-property-grid')!;
      await vi.waitFor(
        () =>
          expect(
            grid.shadowRoot!.querySelectorAll('[data-row]').length,
          ).toBeGreaterThan(1),
        { timeout: 5000 },
      );
    });
});
