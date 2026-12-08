import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/window/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

it.each(Object.values(modules).map((m) => [m.default.featureId, m.default]))(
  '%s renders a real war-window and its buttons run',
  async (_, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(
      target,
      Object.fromEntries(example.controls.map((c) => [c.name, c.default])),
    );
    expect(target.querySelector('war-window')).not.toBeNull();
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      ':scope > div > div > button',
    ))
      button.click();
    await new Promise((resolve) => setTimeout(resolve));
  },
);
