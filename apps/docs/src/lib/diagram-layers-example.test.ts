import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  ['../examples/diagram/DIAG-A11-F{01,02,03,04,05,06,07,08,09,10,11,12,13,14,15,18,19,20,21,22,23,24,25,27}.ts', '../examples/diagram/DIAG-A07-F{02,03,04,07,08,09,10,17,18,19,20,21,23,25,27,28}.ts'],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

test('layer, z-order and selection examples render and run every action', async () => {
  const examples = Object.values(modules).map((m) => m.default);
  expect(examples).toHaveLength(40);
  for (const example of examples) {
    const target = document.createElement('div');
    document.body.append(target);
    const values = Object.fromEntries(example.controls.map((c) => [c.name, c.default]));
    await example.render(target, values);
    expect(target.querySelector('war-diagram'), example.featureId).not.toBeNull();
    for (const button of target.querySelectorAll('button')) button.click();
    expect(target.querySelector('pre')?.textContent, example.featureId).toBeTruthy();
    target.remove();
  }
});
