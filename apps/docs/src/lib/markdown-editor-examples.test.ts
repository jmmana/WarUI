import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/markdown-editor/*.ts',
  { eager: true },
);

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it('renders every WarMarkdownEditor example with the real element and runs its actions', async () => {
  window.print = () => {};
  const all = Object.entries(modules);
  expect(all.length).toBeGreaterThan(0);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  for (const [path, { default: example }] of all) {
    expect(path.endsWith(`${example.featureId}.ts`), path).toBe(true);
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const editor = target.querySelector('war-markdown-editor');
    expect(editor, example.featureId).toBeTruthy();
    expect(
      target.querySelector('[data-role="state"]')?.textContent,
    ).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    await vi.advanceTimersByTimeAsync(500);
    target.remove();
  }
});
