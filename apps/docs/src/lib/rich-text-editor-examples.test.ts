import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';
import { richTextSpecIds } from './rich-text-editor-specs.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/rich-text-editor/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('has one example per spec ID', () => {
  const ids = Object.values(modules)
    .map((m) => m.default.featureId)
    .sort();
  expect(ids).toEqual(richTextSpecIds().sort());
});

it('runs every WarRichTextEditor example and its actions with the real element', async () => {
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      const element = target.querySelector('war-rich-text-editor');
      if (!element) throw new Error('no element');
      for (const button of target.querySelectorAll('button')) button.click();
      await new Promise((done) => setTimeout(done, 5));
      if (!target.querySelector('output[data-role="state"]')?.textContent)
        throw new Error('no state');
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);
