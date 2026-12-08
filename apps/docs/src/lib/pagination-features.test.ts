import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/pagination/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

test.each(Object.values(modules).map((m) => [m.default.featureId, m.default]))(
  '%s renders a live pagination',
  async (_, example) => {
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, {});
    expect(target.querySelector('war-pagination')?.shadowRoot).toBeTruthy();
  },
);
