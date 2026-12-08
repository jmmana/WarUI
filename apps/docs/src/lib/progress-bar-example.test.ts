// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/progress-bar/*.ts',
  { eager: true },
);

test('every ProgressBar ID renders the real component', async () => {
  for (const [path, module] of Object.entries(modules)) {
    const example = module.default;
    expect(path).toContain(example.featureId);
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, {});
    const element = target.querySelector('war-progress-bar');
    expect(element?.shadowRoot, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    target.remove();
  }
});
