import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  // The Angular wrapper needs its ng-packagr build; the docs build covers it.
  ['../examples/anchor/*.ts', '!../examples/anchor/ANCH-A08-F03.ts'],
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

it('runs every WarAnchor example and its actions with the real element', async () => {
  window.print = () => {};
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      expect(
        target.querySelector('war-anchor, [data-demo]'),
        example.featureId,
      ).toBeTruthy();
      for (const button of target.querySelectorAll('button')) button.click();
      await new Promise((done) => setTimeout(done, 5));
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);

it('ANCH-A08-F06 keeps the store, field and list together and resets', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  const module = await import('../examples/anchor/ANCH-A08-F06.ts');
  await module.default.render(target, {});
  const list = target.querySelector('war-anchor')!;
  const form = target.querySelector('form')!;
  const field = form.querySelector<HTMLInputElement>('[name=section]')!;
  const buttons = [...target.querySelectorAll('button')];
  expect(field.value).toBe('introduction');
  expect(form.textContent).toContain('dirty: false');
  buttons.find((b) => b.textContent === 'Store sets usage')!.click();
  expect(list.value).toBe('usage');
  expect(field.value).toBe('usage');
  expect(form.textContent).toContain('dirty: true');
  buttons.find((b) => b.textContent === 'Reset')!.click();
  expect(list.value).toBe('introduction');
  expect(form.textContent).toContain('dirty: false');
});
