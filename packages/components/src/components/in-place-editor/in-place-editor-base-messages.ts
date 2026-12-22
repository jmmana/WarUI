import type { WarInPlaceEditor } from './war-in-place-editor.js';
import { DEFAULT_MESSAGES } from './in-place-editor-defaults.js';
import { inPlaceEditorText, inPlaceEditorPseudo } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseState } from './in-place-editor-base-state.js';

/** Messages, model conversion and reference states of the in-place editor.
 *
 * @fires war-editstart - Editing began.
 * @fires war-editend - Editing ended; detail has the reason.
 * @fires war-change - The saved value changed.
 * @fires war-input - The draft changed.
 * @fires war-beforesave - A save is about to start; cancelable.
 * @fires war-save - The value was saved.
 * @fires war-saveerror - A save failed.
 * @fires war-validate - Validation finished.
 * @fires war-undo - A change was undone or redone.
 * @fires war-conflict - The server version differs.
 * @fires war-editingchange - Request to change the editing state.
 */
export abstract class InPlaceEditorBaseMessages extends InPlaceEditorBaseState {
  // Messages ---------------------------------------------------------------

  /** A message of this element, looking at `messages` first. @exception default-path */
  msg(key: string, values: Record<string, string | number> = {}): string {
    let text = this.messages?.[key] ?? DEFAULT_MESSAGES[key] ?? key;
    text = text.replace(
      /\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/gu,
      (_, name: string, one: string, other: string) => {
        const n = Number(values[name] ?? 0);
        const form = new Intl.PluralRules(this.language).select(n);
        return (form === 'one' ? one : other).replaceAll('#', String(n));
      },
    );
    for (const [name, replacement] of Object.entries(values))
      text = text.replaceAll(`{${name}}`, inPlaceEditorText(replacement));
    return this.pseudoLocale ? inPlaceEditorPseudo(text) : text;
  }


  /**
   * Puts the editor in one of the reference states.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a11.test.ts.
   */
  applyReferenceState(
    name: (typeof WarInPlaceEditor.referenceStates)[number],
  ): void {
    const host = getInPlaceEditorHost(this);
    if (host.editing) host.cancel();
    host.saving = false;
    host.disabled = false;
    host.errors = [];
    if (name === 'editing' || name === 'saving' || name === 'error')
      host.startEdit();
    if (name === 'saving') host.saving = true;
    if (name === 'error') host.errors = [this.msg('required')];
    if (name === 'disabled') host.disabled = true;
    this.requestUpdate();
  }


  /**
   * Loads a value from a server model through `adapter`.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a10.test.ts.
   */
  fromModel(source: unknown): void {
    const host = getInPlaceEditorHost(this);
    host.value = this.adapter ? this.adapter(source as never) : source;
  }


  /**
   * The value as a model object keyed by `name`.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a10.test.ts.
   */
  toModel(): Record<string, unknown> {
    const host = getInPlaceEditorHost(this);
    return { [host.name || 'value']: host.value };
  }


  /**
   * Merges translated texts over the defaults.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a09.test.ts.
   */
  setMessages(texts: Record<string, string>): void {
    this.messages = { ...this.messages, ...texts };
  }


  protected override get defaultKeys(): Record<string, string> {
    const host = getInPlaceEditorHost(this);
    return {
      [host.saveKeys.join(' / ')]: this.msg('save'),
      [host.cancelKeys.join(' / ')]: this.msg('cancel'),
      'Enter / Space': this.msg('edit'),
    };
  }
}
