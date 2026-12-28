import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/workflow-designer/WORK-A06-*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every selection and manipulation example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBeGreaterThan(0);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    const values = Object.fromEntries(
      (example.controls ?? []).map((item) => [item.name, item.default]),
    );
    await example.render(target, values);
    const designer = target.querySelector('war-workflow-designer');
    expect(designer, example.featureId).toBeTruthy();
    target.remove();
  }
});
