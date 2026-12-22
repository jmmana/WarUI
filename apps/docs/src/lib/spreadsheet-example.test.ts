import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/spreadsheet/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('spreadsheet examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} shows a grid with cells`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      const sheet = target.querySelector('war-spreadsheet')!;
      await vi.waitFor(
        () =>
          expect(
            sheet.shadowRoot!.querySelectorAll('[role=gridcell]').length,
          ).toBeGreaterThan(10),
        { timeout: 5000 },
      );
    });
});
