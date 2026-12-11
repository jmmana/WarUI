import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

// Examples that drive a pure core helper and report the result in a readout.
const modules = import.meta.glob<{ default: Example }>(
  '../examples/diagram/DIAG-A*-F*.ts',
  { eager: true },
);
const CORE = new Set([
  'DIAG-A02-F10', 'DIAG-A02-F11', 'DIAG-A02-F12', 'DIAG-A02-F13', 'DIAG-A02-F21',
  'DIAG-A02-F22', 'DIAG-A02-F24', 'DIAG-A02-F25', 'DIAG-A02-F27',
  'DIAG-A04-F07', 'DIAG-A04-F28', 'DIAG-A06-F19', 'DIAG-A06-F20', 'DIAG-A06-F24', 'DIAG-A06-F27',
  ...['11', '12', '13', '15', '16', '17', '18', '19', '20', '22', '23', '24', '25', '26'].map((n) => `DIAG-A03-F${n}`),
  ...['09', '11', '12', '13', '15', '17', '18', '19', '20', '22', '23', '24', '26', '27'].map((n) => `DIAG-A05-F${n}`),
]);

afterEach(() => document.body.replaceChildren());

test('every core-helper demo renders a diagram and a non-empty readout', async () => {
  const found = Object.values(modules).filter((m) => CORE.has(m.default.featureId));
  expect(found.length).toBe(CORE.size);
  for (const { default: example } of found) {
    const target = document.createElement('div');
    document.body.append(target);
    const values = Object.fromEntries(example.controls.map((c) => [c.name, c.default]));
    await example.render(target, values);
    expect(target.querySelector('war-diagram'), example.featureId).not.toBeNull();
    const text = target.querySelector('output.readout')?.textContent ?? '';
    expect(text.length, example.featureId).toBeGreaterThan(5);
    expect(example.status, example.featureId).toBe('experimental');
  }
});
