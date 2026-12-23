import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/mind-map/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('mind map examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} shows a tree of topics`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const map = target.querySelector('war-mind-map')!;
      expect(
        map.shadowRoot!.querySelectorAll('[role=treeitem]').length,
      ).toBeGreaterThan(5);
    });
});
