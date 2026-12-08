import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/text-box/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
});

it('renders a real war-text-box in every TextBox example', async () => {
  const examples = Object.values(modules).map((module) => module.default);
  expect(examples.length).toBeGreaterThan(97);
  for (const example of examples) {
    const target = document.createElement('div');
    document.body.append(target);
    const values = Object.fromEntries(
      example.controls.map((control) => [control.name, control.default ?? '']),
    );
    await example.render(target, values);
    const field = target.querySelector('war-text-box')!;
    await field.updateComplete;
    expect(
      field.shadowRoot!.querySelector('input, textarea'),
      example.featureId,
    ).not.toBe(null);
    target.remove();
  }
});
