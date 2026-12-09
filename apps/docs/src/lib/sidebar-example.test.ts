// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/sidebar/*.ts',
  { eager: true },
);

test('every Sidebar ID renders the real component', async () => {
  const examples = Object.values(modules).map((module) => module.default);
  expect(examples).toHaveLength(130);
  for (const example of examples) {
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, {});
    const element = target.querySelector('war-sidebar');
    expect(element?.shadowRoot, example.featureId).toBeTruthy();
    target.remove();
  }
});
