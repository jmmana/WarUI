import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/mega-menu/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

const examples = Object.values(modules).map((module) => module.default);

warmUpExample(async () => {
  const target = document.body.appendChild(document.createElement('div'));
  await examples[0]?.render(target, { theme: 'dark' });
});

it('has every WarMegaMenu example', () => {
  expect(examples.length).toBeGreaterThan(0);
});

// One test per example keeps each run short and names a failure.
it.each(examples.map((example) => [example.featureId, example] as const))(
  '%s runs with the real element and its actions',
  async (_id, example) => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    // One action at a time, as a person would press them.
    for (const button of target.querySelectorAll('button')) {
      button.click();
      await new Promise((done) => setTimeout(done, 30));
    }
    target.remove();
  },
);
