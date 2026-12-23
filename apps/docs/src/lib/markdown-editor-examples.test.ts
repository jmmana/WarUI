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

const entries = Object.entries(modules);

it('has every WarMarkdownEditor example', () => {
  expect(entries.length).toBeGreaterThan(0);
});

// One test per example keeps each run short and names a failure.
it.each(
  entries.map(
    ([path, module]) =>
      [module.default.featureId, path, module.default] as const,
  ),
)(
  '%s renders with the real element and runs its actions',
  async (_id, path, example) => {
    window.print = () => {};
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    expect(path.endsWith(`${example.featureId}.ts`), path).toBe(true);
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const editor = target.querySelector('war-markdown-editor');
    expect(editor, example.featureId).toBeTruthy();
    expect(
      target.querySelector('[data-role="state"]')?.textContent,
    ).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    // Clicks start lazy imports (the export code): wait for them before the test ends.
    await vi.dynamicImportSettled();
    await vi.advanceTimersByTimeAsync(500);
    if (example.featureId === 'MARK-A10-F20')
      await vi.waitFor(() =>
        expect(target.querySelector('[data-role="export"] a')).toBeTruthy(),
      );
    target.remove();
  },
);
