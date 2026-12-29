/** Renaming nodes in place (`editable`). */
import type { ReactiveController } from 'lit';
import '../tree-view-edit-messages.js';
import { EditorEvents, type ActionContext } from '../tree-view-edit-actions.js';
import { EditAnnouncer } from '../tree-view-edit-announce.js';
import { closeCheck } from '../tree-view-edit-check.js';
import { resolveCommit, type CommitContext } from '../tree-view-edit-commit.js';
import { NewNodes } from '../tree-view-edit-create.js';
import {
  getEditorControl,
  setEditorFocus,
  setPopoverSide,
} from '../tree-view-edit-dom.js';
import { getRowEdit, type MarksContext } from '../tree-view-edit-marks.js';
import { getFallbackKeys, setRestoredFocus } from '../tree-view-edit-rows.js';
import { OptimisticSaves } from '../tree-view-edit-save.js';
import type { EditSession } from '../tree-view-edit-session.js';
import { openEdit, type StartContext } from '../tree-view-edit-start.js';
import { editStyles } from '../tree-view-edit-styles.js';
import { createTriggers } from '../tree-view-edit-triggers.js';
import type {
  WarTreeEditEndReason,
  WarTreeEditError,
  WarTreeNodeEditState,
} from '../tree-view-edit-types.js';
import type { TreeViewRow } from '../tree-view-data.js';
import type { RowEdit, TreeViewHost } from '../tree-view-host.js';

export const styles = editStyles;

class TreeEditor
  implements ReactiveController, ActionContext, StartContext, MarksContext
{
  #session: EditSession | undefined;
  #editId = 0;
  /** Where the focus may go when the edited node is removed. */
  #fallback: string[] = [];
  /** The editor that already received the focus. */
  #focused = 0;
  #flagged = new Map<string, WarTreeEditError>();
  readonly #announcer: EditAnnouncer;
  readonly #created: NewNodes;
  readonly #saves: OptimisticSaves;
  readonly #listeners: Record<string, (event: Event) => void>;
  readonly #events = new EditorEvents(this);

  constructor(readonly host: TreeViewHost) {
    this.#announcer = new EditAnnouncer(host);
    this.#created = new NewNodes(this);
    this.#saves = new OptimisticSaves(
      this,
      (key) => this.confirm(key),
      (key) => this.#created.drop(key, true),
    );
    this.#listeners = createTriggers(host, {
      start: (key, trigger) => void this.start(key, { trigger }),
      getKey: () => this.#session?.key,
      isLocked: () => !!this.#session && host.blurAction === 'keep-open',
      refocus: () => getEditorControl(this.host)?.focus(),
    });
  }

  hostConnected(): void {
    this.hostUpdated();
  }

  hostDisconnected(): void {
    this.#saves.abortAll();
    const session = this.#session;
    if (session) this.cancel(session, 'external');
  }

  hostUpdated(): void {
    for (const [type, listener] of Object.entries(this.#listeners))
      this.host.shadowRoot?.addEventListener(type, listener, true);
    const session = this.#session;
    if (!session) return;
    if (!this.getNode(session.key)) return this.cancel(session, 'external');
    if (this.#focused !== session.editId && setEditorFocus(this.host, session))
      this.#focused = session.editId;
    setPopoverSide(this.host);
  }

  getSession = () => this.#session;
  getEditId = () => ++this.#editId;
  setSession = (session: EditSession | undefined) => (this.#session = session);
  setFallback = (keys: string[]) => (this.#fallback = keys);
  start = (key: string, options: { trigger?: string; value?: string } = {}) =>
    openEdit(this, key, options);
  commit = (reason?: WarTreeEditEndReason) => this.#events.commit(reason);
  getNode = (key: string) => this.host.data.model.getNode(key);
  isNew = (key: string) => this.#created.has(key);
  confirm = (key: string) => this.#created.confirm(key);
  getError: CommitContext['getError'] = (code, detail, text) =>
    this.#announcer.getError(code, detail, text);
  announceEvent: CommitContext['announceEvent'] = (event, values) =>
    this.#announcer.event(event, values);
  announceText: CommitContext['announceText'] = (text, politeness) =>
    this.#announcer.say(text, politeness);

  getDetail(session: EditSession) {
    const node = this.getNode(session.key);
    return {
      nodeId: session.key,
      node: node ? this.host.data.item(node) : session.item,
      trigger: session.trigger,
      editId: session.editId,
    };
  }

  setError(session: EditSession, error: WarTreeEditError | undefined): void {
    const before = session.error;
    session.error = error;
    this.host.requestUpdate();
    if (before?.message === error?.message) return;
    if (!before && error) this.announceEvent('error', { error: error.message });
    this.host.emitEvent('validation-change', {
      ...this.getDetail(session),
      valid: !error,
      error,
    });
  }

  flag(key: string, error: WarTreeEditError | undefined): void {
    if (error) this.#flagged.set(key, error);
    else this.#flagged.delete(key);
  }

  saveOptimistic(key: string, value: unknown, previousValue: unknown): void {
    this.#saves.add(key, value, previousValue);
  }

  async stop(options: { cancel?: boolean } = {}): Promise<boolean> {
    const session = this.#session;
    if (!session) return true;
    if (!options.cancel) return resolveCommit(this, session, 'api');
    this.cancel(session, 'api');
    return true;
  }

  cancel(
    session: EditSession,
    reason: WarTreeEditEndReason,
    cause: string = reason,
  ): void {
    if (this.#session !== session) return;
    this.host.emitEvent('edit-cancel', {
      ...this.getDetail(session),
      reason,
      cause,
    });
    if (cause !== 'invalid')
      this.announceEvent('cancel', { oldValue: session.original });
    const isNew = this.isNew(session.key);
    this.end(session, reason);
    if (isNew) this.#created.drop(session.key);
  }

  end(session: EditSession, reason: WarTreeEditEndReason): void {
    if (this.#session !== session) return;
    const detail = { ...this.getDetail(session), reason };
    closeCheck(session);
    this.#session = undefined;
    this.host.requestUpdate();
    if (reason !== 'blur' && reason !== 'blur-invalid') {
      const node = this.getNode(session.key);
      setRestoredFocus(
        this.host,
        node ? getFallbackKeys(this.host, node) : this.#fallback,
        reason,
      );
    }
    this.host.emitEvent('edit-end', detail);
  }

  getKey(): string | null {
    return this.#session?.key ?? null;
  }

  async addNode(
    parentKey: string | null,
    data: Record<string, unknown> | undefined,
    edit: boolean,
  ): Promise<string | undefined> {
    if (this.#session && !(await this.stop())) return undefined;
    const key = await this.#created.add(parentKey, data);
    if (key !== undefined && edit) {
      await this.start(key, { trigger: 'create' });
      this.announceText(this.host.message('treeView.editCreated'));
    }
    return key;
  }

  retrySave(key: string): boolean {
    return this.#saves.retry(key);
  }

  getNodeState(key: string): WarTreeNodeEditState {
    const { isSaving, error } = this.#saves.getState(key);
    return {
      invalid: this.#flagged.get(key),
      saveState: isSaving ? 'saving' : error ? 'error' : 'idle',
      saveError: error,
      isNew: this.isNew(key),
    };
  }

  /** What one row adds to its usual look. */
  getRowEdit(row: TreeViewRow): RowEdit {
    const session = this.#session?.key === row.key ? this.#session : undefined;
    return getRowEdit(this, session, row, this.#events);
  }
}

/** Creates the object that runs renaming for one tree. */
export const createController = (host: TreeViewHost) => new TreeEditor(host);
