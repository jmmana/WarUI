import { expect, it, vi } from 'vitest';
import { WarMarkdownEditor } from '@warlockcode/warui/components/markdown-editor/war-markdown-editor';
import example from '../examples/markdown-editor/MARK-A10-F20.js';

it('says why when the export code cannot load', async () => {
  vi.spyOn(WarMarkdownEditor.features['export']!, 'load').mockRejectedValue(
    new Error('offline'),
  );
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const target = document.body.appendChild(document.createElement('div'));
  await example.render(target, { theme: 'dark' });
  target.querySelector('button')!.click();
  await vi.waitFor(() =>
    expect(
      target.querySelector('[data-role="export"] [role="alert"]')?.textContent,
    ).toBe('The export did not load. Try again.'),
  );
});
