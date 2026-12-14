import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

// The WarAutocomplete examples are split into several files (A01 to A06 here)
// so no single worker keeps all of them alive at once.
const modules = import.meta.glob<{ default: Example }>(
  '../examples/auto-complete/AUTO-A{01,02,03,04,05,06}-*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

const examples = Object.values(modules).map((module) => module.default);

it('has the examples of A01 to A06', () => {
  expect(examples.length).toBeGreaterThanOrEqual(20);
});

// One test per example keeps each run short and names a failure.
it.each(examples.map((example) => [example.featureId, example] as const))(
  '%s renders with the real WarAutocomplete element',
  async (_id, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field = target.querySelector('war-autocomplete');
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    target.remove();
    // Let timers and promises started by the example finish, so its element can be freed before the next one.
    await new Promise((resolve) => setTimeout(resolve, 20));
  },
);
