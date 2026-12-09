import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/password-input/PASS-{A02-F04,A03-F03,A04-F01,A04-F03,A04-F04,A05-F01,A05-F02,A05-F03,A06-F02,A06-F05,A08-F02}.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('renders every new PasswordInput example with the real element', async () => {
  const all = Object.values(modules);
  expect(all.length).toBe(11);
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field = target.querySelector('war-password-input');
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
  }
});
