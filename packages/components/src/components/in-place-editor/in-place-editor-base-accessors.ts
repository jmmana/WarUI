import type { WarInPlaceEditorSnapshot } from './in-place-editor-types.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseGroup } from './in-place-editor-base-group.js';

/** Value, draft, snapshot and history accessors of the in-place editor. */
export abstract class InPlaceEditorBaseAccessors extends InPlaceEditorBaseGroup {
  /** Whether the user may start editing now. */
  get editable(): boolean {
    const host = getInPlaceEditorHost(this);
    if (host.disabled || host.readOnly || host.lockedBy) return false;
    if (host.permissions && !host.permissions.includes('edit')) return false;
    if (host.canEdit && !host.canEdit(host.value)) return false;
    return true;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-accessors.ts.
   */
  get dirty(): boolean {
    const host = getInPlaceEditorHost(this);
    return !host.isEqual(host.draft, host.toDraft(host.value));
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a03.test.ts, in-place-editor-a04.test.ts.
   */
  get currentDraft(): unknown {
    const host = getInPlaceEditorHost(this);
    return host.draft;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-accessors.ts, in-place-editor-a02.test.ts.
   */
  get currentErrors(): string[] {
    const host = getInPlaceEditorHost(this);
    return [...host.errors];
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-accessors.ts, in-place-editor-a04.test.ts.
   */
  get currentWarnings(): string[] {
    const host = getInPlaceEditorHost(this);
    return [...host.warnings];
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a03.test.ts.
   */
  get pending(): number {
    const host = getInPlaceEditorHost(this);
    return host.pendingSaves.length;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a06.test.ts.
   */
  getValue(): unknown {
    const host = getInPlaceEditorHost(this);
    return host.value;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-testing.ts.
   */
  setValue(value: unknown): void {
    const host = getInPlaceEditorHost(this);
    host.value = value;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a10.test.ts.
   */
  getSnapshot(): WarInPlaceEditorSnapshot {
    const host = getInPlaceEditorHost(this);
    return {
      editing: host.editing,
      value: host.value,
      draft: host.draft,
      dirty: this.dirty,
      saving: host.saving,
      errors: this.currentErrors,
      warnings: this.currentWarnings,
    };
  }


  /** Current mode: `display`, `editing` or `saving`. */
  getState(): string {
    const host = getInPlaceEditorHost(this);
    return host.editing ? (host.saving ? 'saving' : 'editing') : 'display';
  }


  /**
   * The last values that were saved, newest first.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-accessors.ts, in-place-editor-a06.test.ts.
   */
  get changeHistory(): { value: unknown; at: number }[] {
    const host = getInPlaceEditorHost(this);
    return [...host.audit].reverse();
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a06.test.ts.
   */
  restoreVersion(index: number): void {
    const host = getInPlaceEditorHost(this);
    const entry = this.changeHistory[index];
    if (entry) host.value = entry.value;
  }
}
