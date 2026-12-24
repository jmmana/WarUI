import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/gantt-chart/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('gantt chart examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} shows its tasks`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const chart = target.querySelector('war-gantt-chart')!;
      await vi.waitFor(
        () => expect(chart.shadowRoot!.querySelector('.bar')).not.toBeNull(),
        { timeout: 15000 },
      );
    }, 20000);
});
