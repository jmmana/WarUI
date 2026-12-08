import { afterEach, expect, it, vi } from 'vitest';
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
  vi.restoreAllMocks();
});

it('runs every WarDropdownButton example and its actions with the real element', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true);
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
