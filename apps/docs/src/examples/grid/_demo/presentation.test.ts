// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from '../../../lib/examples.js';

/** Mounts every column presentation example and uses its controls. */
const modules = import.meta.glob<{ default: Example }>(
  '../GRID-A07-F{02,10,11,12,13,15,17,18,20,21,22,23,24,25,27,28}.ts',
  {
    eager: true,
  },
);

afterEach(() => document.body.replaceChildren());

describe('column presentation and grouping examples', () => {
  for (const [path, module] of Object.entries(modules)) {
    it(`${module.default.featureId} renders a grid and its controls work`, async () => {
      const target = document.createElement('div');
      document.body.append(target);
      const errors: unknown[] = [];
      const listen = (event: ErrorEvent) => errors.push(event.error);
      window.addEventListener('error', listen);
      module.default.render(target);
      await Promise.resolve();
      expect(target.querySelector('[role="grid"]'), path).not.toBeNull();
      for (const control of target.querySelectorAll<HTMLElement>(
        '.wgd-toolbar button, .wgd-toolbar input[type=checkbox], .wgd-panel button',
      ))
        control.click();
      await Promise.resolve();
      window.removeEventListener('error', listen);
      expect(errors).toEqual([]);
      expect(target.textContent).not.toContain('could not render');
      expect(
        target.querySelectorAll('[role="gridcell"]').length,
      ).toBeGreaterThan(0);
    });
  }
});
