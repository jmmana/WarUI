import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>('../examples/form/*.ts', {
  eager: true,
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('form examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} renders its fields and has its values`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      const form = target.querySelector('war-form')!;
      expect(Object.keys(await form.getValues()).length).toBeGreaterThan(0);
    });
});
