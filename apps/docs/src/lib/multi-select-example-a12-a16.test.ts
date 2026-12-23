import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

// The WarMultiSelect examples are split into several files (A12 to A16 here)
// so no single worker keeps all of them alive at once.
// F22 and F23 import the built Angular package, which the unit job does not have:
// e2e/multi-select-forms.spec.ts runs them against the built site.
const modules = import.meta.glob<{ default: Example }>(
  [
    '../examples/multi-select/MULT-A{12,13,14,15,16}-*.ts',
    '!../examples/multi-select/MULT-A15-F2[23].ts',
  ],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

const examples = Object.values(modules).map((module) => module.default);

it('has the examples of A12 to A16', () => {
  expect(examples.length).toBeGreaterThanOrEqual(20);
});

// One test per example keeps each run short and its failure named.
it.each(examples.map((example) => [example.featureId, example] as const))(
  '%s renders with the real WarMultiSelect element',
  async (_id, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field = target.querySelector('war-multi-select');
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    target.remove();
    // Let timers and promises started by the example finish, so its element can be freed before the next one.
    await new Promise((resolve) => setTimeout(resolve, 20));
  },
);
