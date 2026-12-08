import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/select/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('select examples', () => {
  for (const [path, module] of Object.entries(modules)) {
    const id = path.split('/').pop()!.replace('.ts', '');
    it(`${id} renders a live war-select whose controls work`, async () => {
      const target = document.createElement('div');
      document.body.append(target);
      await module.default.render(target, {});
      const element = target.querySelector('war-select') as HTMLElement & {
        updateComplete: Promise<boolean>;
        show(): void;
        hide(): void;
      };
      expect(module.default.featureId).toBe(id);
      await element.updateComplete;
      for (const button of target.querySelectorAll('button')) button.click();
      element.show();
      await element.updateComplete;
      element.hide();
      expect(element.shadowRoot?.querySelector('[part=trigger]')).toBeTruthy();
      // The 10 000 row examples need more than the default on a busy runner.
    }, 90_000);
  }
});
