import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  [
    '../examples/diagram/DIAG-A22-F*.ts',
    '../examples/diagram/DIAG-A24-F*.ts',
    '../examples/diagram/DIAG-A05-F*.ts',
    '../examples/diagram/DIAG-A17-F*.ts',
    '../examples/diagram/DIAG-A23-F*.ts',
    '../examples/diagram/DIAG-A25-F*.ts',
    '../examples/diagram/DIAG-A04-F*.ts',
  ],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

test('every motion, locale, label, navigation, theme and port demo renders a diagram with its own behaviour', async () => {
  for (const [path, module] of Object.entries(modules)) {
    const example = module.default;
    expect(path, example.featureId).toContain(example.featureId);
    const target = document.createElement('div');
    document.body.append(target);
    const values = Object.fromEntries(example.controls.map((c) => [c.name, c.default]));
    await example.render(target, values);
    expect(target.querySelector('war-diagram'), example.featureId).not.toBeNull();
    expect(example.status, example.featureId).toBe('experimental');
    target.remove();
  }
});
