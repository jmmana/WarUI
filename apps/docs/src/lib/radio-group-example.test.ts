// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import type { Example } from './examples.js';

// happy-dom has no ElementInternals.
HTMLElement.prototype.attachInternals = () =>
  ({
    setFormValue() {},
    setValidity() {},
  }) as unknown as ElementInternals;

const modules = import.meta.glob<{ default: Example }>(
  '../examples/radio-group/*.ts',
  { eager: true },
);

test('every RadioGroup ID renders the real component', async () => {
  const examples = Object.values(modules).map((module) => module.default);
  expect(examples).toHaveLength(132);
  for (const example of examples) {
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, {});
    const element = target.querySelector('war-radio-group');
    expect(element?.shadowRoot, example.featureId).toBeTruthy();
    target.remove();
  }
});
