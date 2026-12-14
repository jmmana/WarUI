import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/popover/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

const examples = Object.values(modules).map((module) => module.default);

it('has every WarPopover example', () => {
  expect(examples.length).toBeGreaterThan(0);
});

// One test per example keeps each run short and names a failure.
it.each(examples.map((example) => [example.featureId, example] as const))(
  '%s renders with the real element',
  async (_id, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const popover = target.querySelector('war-popover');
    expect(popover?.shadowRoot, example.featureId).toBeTruthy();
    target.remove();
  },
);
