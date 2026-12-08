// @vitest-environment happy-dom
import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/fab/FAB-A0[4-9]-*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

for (const [path, module] of Object.entries(modules)) {
  const example = module.default;
  test(`${example.featureId} renders a live war-fab and its controls work`, async () => {
    expect(path).toContain(example.featureId);
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, {});
    const fab = target.querySelector('war-fab') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    await fab.updateComplete;
    expect(fab.shadowRoot?.querySelector('[part=base]')).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    expect(example.sources.html).toContain('<war-fab');
  });
}
