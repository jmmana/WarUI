import { getMessage } from './markdown-editor-messages.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { applyCommit } from './markdown-editor-source.js';
import { devWarn } from '../../base/dev-warn.js';
import { mdNormalizeEol } from './md-parse.js';

/** Update form for the markdown editor. */
export function updateForm(editor: MarkdownEditorHost): void {
  const internals = editor.internals;
  if (!internals?.setFormValue) return;
  if (editor.name) internals.setFormValue(editor.text);
  else internals.setFormValue(null);
  if (editor.required && editor.text.trim() === '') {
    const anchor = editor.sourceElement ?? editor.richElement ?? undefined;
    internals.setValidity(
      { valueMissing: true },
      getMessage(editor, 'required'),
      anchor,
    );
  } else internals.setValidity({});
}

/** Check validity for the markdown editor. */
export function getValidityState(editor: MarkdownEditorHost): boolean {
  const ok = editor.validity.valid;
  if (!ok) editor.emit('invalid', { message: editor.validationMessage });
  return ok;
}

/** Restores the default value (uncontrolled editors only). */
export function applyReset(editor: MarkdownEditorHost): void {
  if (editor.isControlled) {
    devWarn(
      'war-markdown-editor',
      "reset() on a controlled editor is the host's responsibility.",
    );
    return;
  }
  const next = mdNormalizeEol(editor.defaultValue ?? '');
  applyCommit(editor, next, 'reset', '');
}
