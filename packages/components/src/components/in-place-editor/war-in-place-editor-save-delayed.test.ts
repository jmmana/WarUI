/** A save before the editing code has arrived keeps the draft of the call. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';

afterEach(() => document.body.replaceChildren());

it('waits for the code, then saves', async () => {
  const feature = WarInPlaceEditor.features.editor;
  const load = feature.load;
  let open = () => {};
  const gate = new Promise<void>((resolve) => (open = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(load));
  const editor = new WarInPlaceEditor();
  editor.value = 'Ada';
  document.body.append(editor);
  await new Promise((resolve) => setTimeout(resolve, 0));
  editor.startEdit();
  editor.setDraft('Grace');
  const saved = editor.save();
  expect(editor.value).toBe('Ada');
  open();
  await expect(saved).resolves.toBe(true);
  expect(editor.value).toBe('Grace');
});
