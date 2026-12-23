import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/tree-view/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('tree view examples', () => {
  // Examples of the element; guides of the docs have their own tests.
  for (const [path, { default: example }] of Object.entries(modules).filter(
    ([, { default: example }]) => example.element === 'war-tree-view',
  ))
    it(`${example.featureId} draws a tree`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const tree = target.querySelector('war-tree-view')!;
      await vi.waitFor(
        () =>
          expect(
            tree.shadowRoot!.querySelector('[role=treeitem]'),
          ).not.toBeNull(),
        { timeout: 5000 },
      );
    });
});
