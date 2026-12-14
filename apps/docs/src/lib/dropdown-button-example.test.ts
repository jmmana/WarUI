import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  // The Angular wrapper needs its ng-packagr build; the docs build covers it.
  [
    '../examples/dropdown-button/*.ts',
    '!../examples/dropdown-button/DROPD-A08-F03.ts',
  ],
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

it('runs every WarDropdownButton example and its actions with the real element', async () => {
  window.confirm = () => true;
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      expect(
        target.querySelector('war-dropdown-button, [data-demo]'),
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

it('DROPD-A08-F06 keeps the store, field and menu together and resets', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  const module = await import('../examples/dropdown-button/DROPD-A08-F06.ts');
  await module.default.render(target, {});
  const menu = target.querySelector('war-dropdown-button')!;
  const form = target.querySelector('form')!;
  const field = form.querySelector<HTMLInputElement>('[name=action]')!;
  const find = (text: string) =>
    [...target.querySelectorAll('button')].find((b) => b.textContent === text)!;
  expect(field.value).toBe('open');
  expect(form.textContent).toContain('dirty: false');
  find('Store sets rename').click();
  expect(menu.value).toBe('rename');
  expect(field.value).toBe('rename');
  expect(form.textContent).toContain('dirty: true');
  find('Reset').click();
  expect(menu.value).toBe('open');
  expect(form.textContent).toContain('dirty: false');
});
