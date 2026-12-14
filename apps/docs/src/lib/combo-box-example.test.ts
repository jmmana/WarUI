import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/combo-box/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

const examples = Object.values(modules).map((module) => module.default);

it('has every WarComboBox example', () => {
  expect(examples.length).toBeGreaterThanOrEqual(232);
});

// One test per example keeps each run short and names a failure.
it.each(examples.map((example) => [example.featureId, example] as const))(
  '%s renders with the real WarComboBox element',
  async (_id, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const field =
      target.querySelector('war-combo-box') ??
      [...target.querySelectorAll('div')]
        .map((host) => host.shadowRoot?.querySelector('war-combo-box'))
        .find(Boolean);
    expect(field?.shadowRoot, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    target.remove();
  },
);
