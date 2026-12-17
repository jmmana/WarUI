import type { RichTextNormalizationReport } from './rte-doc.js';
import { richTextCommands, type RichTextCommandMap } from './rte-commands.js';
import { richTextSchema, type RichTextMark, type RichTextNode, type RichTextSchema } from './rte-schema.js';
import { RichTextMapping, RichTextStep, RichTextTransaction, createState, type RichTextOrigin, type RichTextSelection, type RichTextState } from './rte-state.js';
import type { RichTextHistoryEntry, RichTextChangeEvent, RichTextCoreOptions, RichTextEventName, Listener, RichTextBookmark } from './rte-engine-types.js';
import { RichTextTrackedPosition } from './rte-engine-constants.js';

import { getRichTextCoreHost } from './rte-engine-host.js';
import { load, state, doc, isComposing, editable, setMode, on, emit, getValue, text, textLength, createTransaction, history, canUndo, canRedo, closeHistoryGroup, clearHistory, record, rebase, travel, undo, redo } from './rte-engine-history.js';
import { dispatch, reject, commit, normalizeTransaction, finish, queueChange, flushChanges } from './rte-engine-commit.js';
import { run, runAsUser, canExecute, insertText, setValue, setSelection, setTextSelection, selectionRange, trackPosition, getBookmark, restoreBookmark, nearest, moveGap, getVersion, pendingSteps, acknowledge, applyRemoteSteps, rebaseOnly, compositionStart, compositionEnd, destroy, storedMarks } from './rte-engine-selection.js';

export type { RichTextHistoryEntry, RichTextRejection, RichTextChangeEvent, RichTextNormalizer, RichTextTransactionFilter, RichTextAppendTransaction, RichTextCoreOptions, RichTextEventName, RichTextBookmark } from './rte-engine-types.js';
export { RichTextLoadError, parseContent, diffStep, rebaseSteps, RichTextTrackedPosition } from './rte-engine-constants.js';


export class RichTextCore {
  readonly schema: RichTextSchema;

  readonly commands: RichTextCommandMap;

  options: RichTextCoreOptions;

  private current: RichTextState;

  private readonly listeners = new Map<string, Set<Listener>>();

  private undoStack: RichTextHistoryEntry[] = [];

  private redoStack: RichTextHistoryEntry[] = [];

  private composing = false;

  private deferred: (() => void)[] = [];

  private readonly tracked = new Set<RichTextTrackedPosition>();

  private pendingChange: RichTextChangeEvent | null = null;

  private changeTimer: ReturnType<typeof setTimeout> | undefined;

  private destroyed = false;

  readonly normalizerState = new Map<
    string,
    { hits: number; disabled: boolean }
  >();

  loadReport: RichTextNormalizationReport = { changed: false, entries: [] };

  constructor(options: RichTextCoreOptions = {}) {
    this.options = options;
    this.schema = options.schema ?? richTextSchema;
    this.commands = { ...richTextCommands, ...(options.commands ?? {}) };
    const doc = this.load(options.value);
    this.current = createState(this.schema, doc);
    for (const n of options.normalizers ?? [])
      this.normalizerState.set(n.name, { hits: 0, disabled: false });
  }

  /** Parses and normalizes input; in strict mode invalid input throws and nothing changes. */
  private load(value: unknown): RichTextNode { return load(getRichTextCoreHost(this), value); }

  get state(): RichTextState { return state(getRichTextCoreHost(this)); }

  get doc(): RichTextNode { return doc(getRichTextCoreHost(this)); }

  get isComposing(): boolean { return isComposing(getRichTextCoreHost(this)); }

  get editable(): boolean { return editable(getRichTextCoreHost(this)); }

  setMode(mode: { editable?: boolean; readOnly?: boolean; disabled?: boolean; }): void { setMode(getRichTextCoreHost(this), mode); }

  on(event: RichTextEventName, fn: Listener): () => void { return on(getRichTextCoreHost(this), event, fn); }

  emit(event: RichTextEventName, payload: unknown): void { emit(getRichTextCoreHost(this), event, payload); }

  getValue(): RichTextNode { return getValue(getRichTextCoreHost(this)); }

  get text(): string { return text(getRichTextCoreHost(this)); }

  get textLength(): number { return textLength(getRichTextCoreHost(this)); }

  createTransaction(): RichTextTransaction { return createTransaction(getRichTextCoreHost(this)); }

  get history(): { readonly depth: number; readonly redoDepth: number; readonly groupDelay: number; readonly stack: readonly RichTextHistoryEntry[]; } { return history(getRichTextCoreHost(this)); }

  canUndo(): boolean { return canUndo(getRichTextCoreHost(this)); }

  canRedo(): boolean { return canRedo(getRichTextCoreHost(this)); }

  closeHistoryGroup(): void { closeHistoryGroup(getRichTextCoreHost(this)); }

  clearHistory(): void { clearHistory(getRichTextCoreHost(this)); }

  private record(tr: RichTextTransaction, selBefore: RichTextSelection, selAfter: RichTextSelection, from: number,): void { record(getRichTextCoreHost(this), tr, selBefore, selAfter, from); }

  private rebase(mapping: RichTextMapping): void { rebase(getRichTextCoreHost(this), mapping); }

  private travel(from: RichTextHistoryEntry[], to: RichTextHistoryEntry[], origin: string,): boolean { return travel(getRichTextCoreHost(this), from, to, origin); }

  undo(): boolean { return undo(getRichTextCoreHost(this)); }

  redo(): boolean { return redo(getRichTextCoreHost(this)); }

  /** Applies a transaction through filters, normalization, appended transactions and history. */
  dispatch(tr: RichTextTransaction, origin?: RichTextOrigin): boolean { return dispatch(getRichTextCoreHost(this), tr, origin); }

  private reject(tr: RichTextTransaction, reason: string, origin: RichTextOrigin,): false { return reject(getRichTextCoreHost(this), tr, reason, origin); }

  private commit(tr: RichTextTransaction, origin: RichTextOrigin, flags: { skipChecks?: boolean } = {},): boolean { return commit(getRichTextCoreHost(this), tr, origin, flags); }

  private normalizeTransaction(tr: RichTextTransaction): void { normalizeTransaction(getRichTextCoreHost(this), tr); }

  private finish(tr: RichTextTransaction, oldState: RichTextState, origin: RichTextOrigin, changes: boolean, applied: RichTextTransaction[],): void { finish(getRichTextCoreHost(this), tr, oldState, origin, changes, applied); }

  private queueChange(event: RichTextChangeEvent, mapping: RichTextMapping,): void { queueChange(getRichTextCoreHost(this), event, mapping); }

  /** Emits any debounced change event now. */
  flushChanges(): void { flushChanges(getRichTextCoreHost(this)); }

  run(name: string, ...args: unknown[]): boolean { return run(getRichTextCoreHost(this), name, ...args); }

  /** Runs a command as user input (blocked in read-only mode). */
  runAsUser(name: string, ...args: unknown[]): boolean { return runAsUser(getRichTextCoreHost(this), name, ...args); }

  canExecute(name: string, ...args: unknown[]): boolean { return canExecute(getRichTextCoreHost(this), name, ...args); }

  insertText(text: string, origin: RichTextOrigin = 'user', marks?: readonly RichTextMark[] | null,): boolean { return insertText(getRichTextCoreHost(this), text, origin, marks); }

  /** Replaces the whole document (controlled value updates, loading). Returns false when unchanged. */
  setValue(value: unknown, options: { origin?: RichTextOrigin; keepHistory?: boolean } = {},): boolean { return setValue(getRichTextCoreHost(this), value, options); }

  setSelection(sel: RichTextSelection, origin: RichTextOrigin = 'api'): void { setSelection(getRichTextCoreHost(this), sel, origin); }

  setTextSelection(anchor: number, head = anchor, origin: RichTextOrigin = 'api',): void { setTextSelection(getRichTextCoreHost(this), anchor, head, origin); }

  selectionRange(): { from: number; to: number } { return selectionRange(getRichTextCoreHost(this)); }

  /** A tracked position that follows edits (bookmarks and external anchors). */
  trackPosition(pos: number, assoc = 1): RichTextTrackedPosition { return trackPosition(getRichTextCoreHost(this), pos, assoc); }

  getBookmark(): RichTextBookmark { return getBookmark(getRichTextCoreHost(this)); }

  restoreBookmark(b: RichTextBookmark): void { restoreBookmark(getRichTextCoreHost(this), b); }

  nearest(pos: number): number | null { return nearest(getRichTextCoreHost(this), pos); }

  /** Moves a gap cursor (between non-text blocks) one step. Returns true when it moved. */
  moveGap(dir: -1 | 1): boolean { return moveGap(getRichTextCoreHost(this), dir); }

  private confirmedVersion = 0;

  private unconfirmed: RichTextStep[] = [];

  /** Number of remote steps applied. */
  getVersion(): number { return getVersion(getRichTextCoreHost(this)); }

  /** Local steps not yet acknowledged by the channel. */
  get pendingSteps(): readonly RichTextStep[] { return pendingSteps(getRichTextCoreHost(this)); }

  /** Marks the first `count` local steps as acknowledged. */
  acknowledge(count: number): void { acknowledge(getRichTextCoreHost(this), count); }

  /** Applies steps from another client, rebasing local unconfirmed steps over them. */
  applyRemoteSteps(remote: readonly RichTextStep[]): boolean { return applyRemoteSteps(getRichTextCoreHost(this), remote); }

  private rebaseOnly(mapping: RichTextMapping): void { rebaseOnly(getRichTextCoreHost(this), mapping); }

  compositionStart(): void { compositionStart(getRichTextCoreHost(this)); }

  compositionEnd(): void { compositionEnd(getRichTextCoreHost(this)); }

  destroy(): void { destroy(getRichTextCoreHost(this)); }

  /** Marks currently active for typing. */
  get storedMarks(): RichTextMark[] | null { return storedMarks(getRichTextCoreHost(this)); }
}
