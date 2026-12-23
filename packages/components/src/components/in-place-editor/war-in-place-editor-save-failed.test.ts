/** The editing code cannot load: a save resolves false and keeps the value. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';

afterEach(() => document.body.replaceChildren());

it('resolves false and leaves the value', async () => {
  vi.spyOn(WarInPlaceEditor.features.editor, 'load').mockRejectedValue(
    new Error('offline'),
  );
  const editor = new WarInPlaceEditor();
  editor.value = 'Ada';
  document.body.append(editor);
  await new Promise((resolve) => setTimeout(resolve, 0));
  editor.startEdit();
  editor.setDraft('Grace');
  await expect(editor.save()).resolves.toBe(false);
  expect(editor.value).toBe('Ada');
});
