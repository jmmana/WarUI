/** The toolbar code cannot load: the editor keeps working without it. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarRichTextEditor } from './war-rich-text-editor.js';

vi.mock('./features/toolbar.js', () => {
  throw new Error('offline');
});

afterEach(() => document.body.replaceChildren());

it('edits and serializes without a toolbar', async () => {
  const editor = new WarRichTextEditor();
  editor.toolbar = ['bold'];
  document.body.append(editor);
  await editor.updateComplete;
  expect(editor.insertText('hello')).toBe(true);
  editor.setSelection(1, 6);
  expect(editor.toggleMark('bold')).toBe(true);
  expect(editor.toHTML()).toContain('<strong>hello</strong>');
  expect(editor.shadowRoot!.querySelector('.toolbar')).toBeNull();
});
