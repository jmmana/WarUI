import { describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>('../examples/dashboard/*.ts', {
  eager: true,
});

const defaults = (example: Example) =>
  Object.fromEntries(example.controls.map((c) => [c.name, c.default]));

describe('WarDashboardLayout examples', () => {
  for (const [path, { default: example }] of Object.entries(modules)) {
    it(`${example.featureId} renders with defaults and every select option`, async () => {
      expect(path).toContain(example.featureId);
      expect(example.sources.html.length).toBeGreaterThan(10);
      const base = defaults(example);
      const variants: Record<string, string | boolean | number>[] = [base];
      for (const c of example.controls) {
        if (c.type === 'select')
          for (const o of c.options) variants.push({ ...base, [c.name]: o.value });
        if (c.type === 'checkbox') variants.push({ ...base, [c.name]: !c.default });
      }
      for (const values of variants) {
        const target = document.body.appendChild(document.createElement('div'));
        await example.render(target, values);
        expect(target.childElementCount).toBeGreaterThan(0);
        if (!/F2[234]$/.test(example.featureId))
          expect(target.querySelector('[style]')).toBeNull();
        document.body.replaceChildren();
      }
    });
  }
});
