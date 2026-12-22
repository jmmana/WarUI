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


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a03.test.ts.
   */
  get canRedo(): boolean {
    const host = getInPlaceEditorHost(this);
    return host.redoStack.length > 0;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-display.ts, in-place-editor-a03.test.ts.
   */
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


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a03.test.ts.
   */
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
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a03.test.ts.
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


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a03.test.ts.
   */
  get conflict(): boolean {
    const host = getInPlaceEditorHost(this);
    return host.hasConflict;
  }
}
