import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/diagram/DIAG-A01-F*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

test('DIAG-A01 has an interactive diagram example for every specified feature', async () => {
  const examples = Object.values(modules).map((module) => module.default);
  expect(examples).toHaveLength(27);
  expect(new Set(examples.map((example) => example.featureId)).size).toBe(27);

  for (const example of examples) {
    const target = document.createElement('div');
    document.body.append(target);
    const values = Object.fromEntries(
      example.controls.map((control) => [control.name, control.default]),
    );
    await example.render(target, values);
    const diagram = target.querySelector('war-diagram');
    expect(diagram, example.featureId).not.toBeNull();
    expect(
      diagram?.shadowRoot?.querySelector('svg'),
      example.featureId,
    ).not.toBeNull();
    expect(example.status, example.featureId).toBe('experimental');
    target.remove();
  }
});
