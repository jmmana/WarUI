import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/bottom-sheet/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('bottom sheet examples', () => {
  for (const [path, module] of Object.entries(modules)) {
    const id = path.split('/').pop()!.replace('.ts', '');
    it(`${id} renders a live war-bottom-sheet whose controls work`, async () => {
      const target = document.createElement('div');
      document.body.append(target);
      const values = Object.fromEntries(
        module.default.controls.map((control) => [
          control.name,
          control.default,
        ]),
      );
      await module.default.render(target, values);
      const sheet = target.querySelector('war-bottom-sheet')!;
      expect(module.default.featureId).toBe(id);
      await sheet.updateComplete;
      await sheet.openSheet();
      expect(sheet.shadowRoot?.querySelector('[part=panel]')).toBeTruthy();
      for (const button of target.querySelectorAll('button'))
        if (!/history|Print/.test(button.textContent ?? '')) button.click();
      await sheet.updateComplete;
      sheet.remove();
    });
  }
});
