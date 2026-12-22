import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/scheduler/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('scheduler examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} renders its events`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const scheduler = target.querySelector('war-scheduler')!;
      await vi.waitFor(
        () =>
          expect(
            scheduler.shadowRoot!.querySelectorAll('[data-key]').length,
          ).toBeGreaterThan(0),
        { timeout: 5000 },
      );
    });
});
