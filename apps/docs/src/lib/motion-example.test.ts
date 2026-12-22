// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/motion/*.ts',
  { eager: true },
);
const examples = Object.values(modules).map((module) => module.default);

describe('motion examples', () => {
  it('covers every item of the motion helpers', () => {
    expect(examples.map((example) => example.featureId).sort()).toEqual(
      [1, 2, 3, 4, 5, 6].map((n) => `MOTION-F${n}`),
    );
  });
  it.each(examples.map((example) => [example.featureId, example] as const))(
    '%s renders with and without reduced motion',
    async (_, example) => {
      for (const reduce of [false, true]) {
        const stage = document.body.appendChild(document.createElement('div'));
        const values = Object.fromEntries(
          example.controls.map((control) => [control.name, control.default]),
        );
        await example.render(stage, { ...values, reduce });
        expect(stage.childElementCount).toBeGreaterThan(0);
        stage.remove();
      }
    },
  );
});
