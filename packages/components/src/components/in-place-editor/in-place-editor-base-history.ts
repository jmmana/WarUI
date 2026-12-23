import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseSave } from './in-place-editor-base-save.js';

/** Undo, redo and remote conflict handling of the in-place editor. */
export abstract class InPlaceEditorBaseHistory extends InPlaceEditorBaseSave {
  // Undo ----------------------------------------------------------------------

  private pushUndo(previous: unknown): void {
    const host = getInPlaceEditorHost(this);
    host.undoStack.push(previous);
    host.undoneAt = this.clock ? this.clock() : Date.now();
    host.redoStack = [];
    if (host.undoStack.length > host.historyLimit) host.undoStack.shift();
  }


  get canUndo(): boolean {
    const host = getInPlaceEditorHost(this);
    return host.undoStack.length > 0;
  }


  /** Whether an undone value can be applied again. */
  get canRedo(): boolean {
    const host = getInPlaceEditorHost(this);
    return host.redoStack.length > 0;
  }


  /** Restores the previous value; false when there is none or the undo window passed. */
  undo(): boolean {
    const host = getInPlaceEditorHost(this);
    if (!host.undoStack.length) return false;
    const now = this.clock ? this.clock() : Date.now();
    if (host.undoWindow && now - host.undoneAt > host.undoWindow) return false;
    host.redoStack.push(host.value);
    host.value = host.undoStack.pop();
    this.send('undo', { value: host.value, redo: false });
    return true;
  }


  /** Applies the last undone value again; false when there is none. */
  redo(): boolean {
    const host = getInPlaceEditorHost(this);
    if (!host.redoStack.length) return false;
    host.undoStack.push(host.value);
    host.value = host.redoStack.pop();
    this.send('undo', { value: host.value, redo: true });
    return true;
  }


  // Conflicts -------------------------------------------------------------------

  /**
   * Called when the server reports another version.
   */
  reportRemote(
    remote: unknown,
    version: number,
  ): 'keep' | 'take' | 'merge' | 'none' {
    const host = getInPlaceEditorHost(this);
    if (version === host.version) return 'none';
    host.hasConflict = true;
    this.send('conflict', { local: host.draft, remote, version });
    const choice = host.conflictHandler?.(host.draft, remote) ?? 'keep';
    if (choice === 'take') {
      host.value = remote;
      host.draft = host.toDraft(remote);
      host.version = version;
      host.hasConflict = false;
    }
    this.requestUpdate();
    return choice;
  }


  /** Whether a save conflict is open. */
  get conflict(): boolean {
    const host = getInPlaceEditorHost(this);
    return host.hasConflict;
  }
}
