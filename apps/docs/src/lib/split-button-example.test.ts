import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  // The Angular wrapper needs its ng-packagr build; the docs build covers it.
  [
    '../examples/split-button/*.ts',
    '!../examples/split-button/SPLIT-A08-F03.ts',
  ],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every WarSplitButton example with the real element', async () => {
  window.print = () => {};
  window.confirm = () => true;
  const all = Object.values(modules);
  expect(all.length).toBeGreaterThan(0);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const split = target.querySelector('war-split-button, [data-demo]');
    expect(split, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    await new Promise((done) => setTimeout(done, 5));
    target.remove();
  }
});
