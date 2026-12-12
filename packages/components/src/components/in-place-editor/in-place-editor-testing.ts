import type { WarInPlaceEditor } from './war-in-place-editor.js';

/** Types a draft into an editor and saves it; resolves to true when kept. */
export async function inPlaceEditorInteract(
  editor: WarInPlaceEditor,
  text: unknown,
  options: { save?: boolean } = {},
): Promise<boolean> {
  editor.startEdit();
  await editor.updateComplete;
  editor.setDraft(text);
  const keep = options.save === false ? false : await editor.save();
  await editor.updateComplete;
  return keep;
}

/** Sets the saved value and waits for the render. */
export async function inPlaceEditorSetData(
  editor: WarInPlaceEditor,
  value: unknown,
): Promise<void> {
  editor.setValue(value);
  await editor.updateComplete;
}
