import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/file-manager/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('file manager examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} draws its files`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const manager = target.querySelector('war-file-manager')!;
      await vi.waitFor(
        () =>
          expect(
            manager.shadowRoot!.querySelector('.content [data-id]'),
          ).not.toBeNull(),
        { timeout: 5000 },
      );
    });
});
