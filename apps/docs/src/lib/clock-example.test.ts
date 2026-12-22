import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/clock/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('clock examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} renders a time`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const clock = target.querySelector('war-clock')!;
      await vi.waitFor(() =>
        expect(
          clock.shadowRoot!.querySelector('time[datetime]'),
        ).not.toBeNull(),
      );
    });
});
