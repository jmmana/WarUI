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


  get dirty(): boolean {
    const host = getInPlaceEditorHost(this);
    return !host.isEqual(host.draft, host.toDraft(host.value));
  }


  get currentDraft(): unknown {
    const host = getInPlaceEditorHost(this);
    return host.draft;
  }


  get currentErrors(): string[] {
    const host = getInPlaceEditorHost(this);
    return [...host.errors];
  }


  get currentWarnings(): string[] {
    const host = getInPlaceEditorHost(this);
    return [...host.warnings];
  }


  get pending(): number {
    const host = getInPlaceEditorHost(this);
    return host.pendingSaves.length;
  }


  getValue(): unknown {
    const host = getInPlaceEditorHost(this);
    return host.value;
  }


  setValue(value: unknown): void {
    const host = getInPlaceEditorHost(this);
    host.value = value;
  }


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


  getState(): string {
    const host = getInPlaceEditorHost(this);
    return host.editing ? (host.saving ? 'saving' : 'editing') : 'display';
  }


  /** The last values that were saved, newest first. */
  get changeHistory(): { value: unknown; at: number }[] {
    const host = getInPlaceEditorHost(this);
    return [...host.audit].reverse();
  }


  restoreVersion(index: number): void {
    const host = getInPlaceEditorHost(this);
    const entry = this.changeHistory[index];
    if (entry) host.value = entry.value;
  }
}
