import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/geo-map/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('geo map examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} draws its regions`, async () => {
      expect(path).toContain(example.featureId);
      const error = vi.spyOn(console, 'error');
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default!]),
      );
      await example.render(target, values);
      const map = target.querySelector('war-geo-map')!;
      await vi.waitFor(
        () =>
          expect(
            map.shadowRoot!.querySelectorAll('.region').length,
          ).toBeGreaterThan(0),
        { timeout: 5000 },
      );
      expect(error).not.toHaveBeenCalled();
      error.mockRestore();
    });
});
