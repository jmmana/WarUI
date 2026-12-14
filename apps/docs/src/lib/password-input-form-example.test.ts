import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/password-input/PASS-{A02-F04,A03-F03,A04-F01,A04-F03,A04-F04,A05-F01,A05-F02,A05-F03,A06-F02,A06-F05,A08-F02}.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

const examples = Object.values(modules).map((module) => module.default);

it('has every PasswordInput example', () => {
  expect(examples.length).toBe(11);
});

// One test per example keeps each run short and names a failure.
it.each(examples.map((example) => [example.featureId, example] as const))(
  '%s renders with the real element',
  async (_id, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field = target.querySelector('war-password-input');
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
  },
);
