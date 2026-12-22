import { EDITOR_GROUPS } from './in-place-editor-groups.js';
import { inPlaceEditorText } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseDraft } from './in-place-editor-base-draft.js';

/** Editing, saving and draft persistence of the in-place editor. */
export abstract class InPlaceEditorBaseSave extends InPlaceEditorBaseDraft {
  // Triggers and lifecycle -----------------------------------------------------

  /**
   * Starts editing; returns false when it is not allowed.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-display.ts, in-place-editor-base-messages.ts.
   */
  startEdit(): boolean {
    const host = getInPlaceEditorHost(this);
    if (host.editing) return true;
    if (!this.editable) return false;
    if (host.group || host.exclusive)
      for (const peer of EDITOR_GROUPS.get(host.group) ?? [])
        if ((peer as unknown) !== this && peer.editing)
          (peer as unknown as InPlaceEditorBaseSave).finish('exclusive');
    if (!this.send('editingchange', { editing: true }, true)) return false;
    host.draft = this.readDraft(host.toDraft(host.value));
    host.errors = [];
    host.warnings = [];
    host.draftReady = true;
    host.editing = true;
    host.focusPending = true;
    this.send('editstart', { value: host.value });
    this.remember('editing');
    this.speak(this.msg('editing', { label: this.label }), 'normal');
    this.armDraftSync();
    return true;
  }


  private armDraftSync(): void {
    const host = getInPlaceEditorHost(this);
    this.writeDraft(host.draft);
  }


  private get draftStorage(): Storage | undefined {
    return this.ownerDocument.defaultView?.localStorage;
  }


  private readDraft(fallback: unknown): unknown {
    const host = getInPlaceEditorHost(this);
    if (!host.draftKey) return fallback;
    try {
      const raw = this.draftStorage?.getItem(`warui-draft:${host.draftKey}`);
      return raw ? (JSON.parse(raw) as unknown) : fallback;
    } catch {
      return fallback;
    }
  }


  private writeDraft(draft: unknown): void {
    const host = getInPlaceEditorHost(this);
    if (!host.draftKey) return;
    try {
      const key = `warui-draft:${host.draftKey}`;
      if (draft === null) this.draftStorage?.removeItem(key);
      else this.draftStorage?.setItem(key, JSON.stringify(draft));
    } catch {
      // Storage can be full or blocked; the draft is then only in memory.
    }
  }


  /** Brings back a draft saved under `draft-key`. */
  restoreDraft(): void {
    const host = getInPlaceEditorHost(this);
    host.draft = this.readDraft(host.draft);
    this.requestUpdate();
  }


  /**
   * Ends editing without keeping the draft.
   * @exception sync-public-contract Synchronous element member; callers: features/editor.ts, in-place-editor-base-display.ts.
   */
  cancel(): void {
    const host = getInPlaceEditorHost(this);
    if (!host.editing) return;
    this.finish('cancel');
  }


  private finish(reason: string): void {
    const host = getInPlaceEditorHost(this);
    this.cancelLater('autosave');
    host.abort?.abort();
    host.draftReady = false;
    host.editing = false;
    host.errors = [];
    host.warnings = [];
    this.writeDraft(null);
    this.send('editend', { reason });
    this.remember('display');
    this.speak(this.msg('stopped', { label: this.label }), 'normal');
    this.requestUpdate();
    void this.updateComplete.then(() =>
      (
        this.shadowRoot?.querySelector('.display') as HTMLElement | null
      )?.focus(),
    );
  }


  /** Validates and saves the draft. Resolves to true when the value was kept. */
  async save(): Promise<boolean> {
    const host = getInPlaceEditorHost(this);
    if (!host.editing || host.saving) return false;
    const next = host.fromDraft(host.draft);
    await host.runValidation(next);
    if (host.errors.length && host.blockInvalid) {
      if (host.focusOnError) host.focusField();
      this.send('validate', { errors: host.errors, valid: false });
      this.requestUpdate();
      return false;
    }
    if (host.skipUnchanged && host.isEqual(next, host.value)) {
      this.finish('unchanged');
      return true;
    }
    if (host.confirm && !host.confirming) {
      host.confirming = true;
      this.requestUpdate();
      return false;
    }
    host.confirming = false;
    if (!this.send('beforesave', { value: next, previous: host.value }, true))
      return false;
    return this.commit(next);
  }


  /** Keeps the value while offline and remembers the save for later. */
  private queueOffline(next: unknown): boolean {
    const host = getInPlaceEditorHost(this);
    host.pendingSaves.push(next);
    host.value = next;
    this.finish('save');
    this.send('offline', { pending: host.pendingSaves.length });
    return true;
  }

  /** Shows the error of a failed save and rolls an optimistic value back. */
  private handleSaveFailure(
    error: unknown,
    next: unknown,
    previous: unknown,
  ): void {
    const host = getInPlaceEditorHost(this);
    host.saving = false;
    if (host.optimistic) {
      host.value = previous;
      this.send('rollback', { value: previous });
    }
    const message = host.mapError
      ? host.mapError(error)
      : error instanceof Error
        ? error.message
        : inPlaceEditorText(error);
    host.errorMessage = message || this.msg('failed');
    host.errors = [host.errorMessage];
    if (!host.editing && host.optimistic) {
      host.draftReady = true;
      host.editing = true;
      host.draft = host.toDraft(next);
    }
    this.send('saveerror', { error: message, value: next });
    this.speak(host.errorMessage, 'minimal');
    this.requestUpdate();
  }

  private async commit(next: unknown): Promise<boolean> {
    const host = getInPlaceEditorHost(this);
    const previous = host.value;
    host.pushUndo(previous);
    host.lastAction = () => void this.commit(next);
    const online =
      host.online ?? this.ownerDocument.defaultView?.navigator.onLine;
    if (host.offlineQueue && online === false)
      return this.queueOffline(next);
    if (host.optimistic) {
      host.value = next;
      this.finish('save');
    }
    if (!host.saveHandler) {
      this.applySaved(next, previous);
      return true;
    }
    host.saving = true;
    host.errorMessage = '';
    this.speak(this.msg('saving'), 'minimal');
    host.abort = new AbortController();
    const mine = ++host.seq;
    try {
      const response = await host.saveHandler(next, {
        signal: host.abort.signal,
        version: host.version,
        previous,
      });
      if (mine !== host.seq) return false;
      const saved =
        host.mapResponse && response !== undefined
          ? host.mapResponse(response)
          : next;
      this.applySaved(saved === undefined ? next : saved, previous);
      return true;
    } catch (error) {
      if (mine !== host.seq) return false;
      this.handleSaveFailure(error, next, previous);
      return false;
    }
  }


  private applySaved(saved: unknown, previous: unknown): void {
    const host = getInPlaceEditorHost(this);
    host.saving = false;
    host.value = saved;
    host.lastSaved = saved;
    host.audit.push({
      value: saved,
      at: this.clock ? this.clock() : Date.now(),
    });
    if (host.audit.length > host.historyLimit) host.audit.shift();
    host.version += 1;
    host.errors = [];
    if (host.successFeedback !== 'none') host.feedback = this.msg('saved');
    this.send('change', { value: saved, previous });
    this.send('save', { value: saved });
    if (host.editing) this.finish('save');
    if (host.cellMode && host.moveOnSave !== 'none')
      this.send('move', { to: host.moveOnSave });
    this.speak(this.msg('saved'), 'minimal');
    if (host.successFeedback !== 'none')
      this.later(
        'feedback',
        () => {
          host.feedback = '';
          this.requestUpdate();
        },
        1500,
      );
    this.requestUpdate();
  }


  /** Saves the pending offline changes in order. */
  async flush(): Promise<void> {
    const host = getInPlaceEditorHost(this);
    const queue = host.pendingSaves.splice(0);
    for (const [index, value] of queue.entries()) {
      try {
        if (host.saveHandler)
          await host.saveHandler(value, {
            signal: new AbortController().signal,
            version: host.version,
            previous: host.lastSaved,
          });
        host.lastSaved = value;
        this.send('save', { value });
      } catch (error) {
        host.pendingSaves.unshift(...queue.slice(index));
        host.errorMessage =
          error instanceof Error ? error.message : this.msg('failed');
        this.send('saveerror', { error: host.errorMessage, value });
        break;
      }
    }
    this.requestUpdate();
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a04.test.ts.
   */
  reset(): void {
    const host = getInPlaceEditorHost(this);
    host.draft = host.toDraft(host.lastSaved ?? host.value);
    host.errors = [];
    host.warnings = [];
    host.errorMessage = '';
    this.requestUpdate();
  }


  get lastSavedValue(): unknown {
    const host = getInPlaceEditorHost(this);
    return host.lastSaved;
  }
}
