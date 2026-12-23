import { featureModule, loadFeature } from '../../base/features.js';
import type * as Editor from './features/editor.js';
import { EDITOR_GROUPS } from './in-place-editor-groups.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseDraft } from './in-place-editor-base-draft.js';

/** Editing, saving and draft persistence of the in-place editor. */
export abstract class InPlaceEditorBaseSave extends InPlaceEditorBaseDraft {
  // Triggers and lifecycle -----------------------------------------------------

  /**
   * Starts editing; returns false when it is not allowed.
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
    let code = featureModule<typeof Editor>(this, 'editor');
    if (!code) {
      code = await loadFeature<typeof Editor>(this, 'editor');
      if (!code) this.fail(new Error('The editor code could not be loaded.'));
      // Editing may have ended while the code was arriving.
      if (!code || !host.editing) return false;
    }
    return code.handleSave(host, next);
  }


  /** Saves the pending offline changes in order. */
  async flush(): Promise<void> {
    const host = getInPlaceEditorHost(this);
    // Only a save queues changes, so its code is here when there are any.
    const code = featureModule<typeof Editor>(this, 'editor');
    if (host.pendingSaves.length && code) await code.handleFlush(host);
    else this.requestUpdate();
  }


  /** Returns the draft to the last saved value and clears the messages. */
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
