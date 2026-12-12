/** The headless editor: state, dispatch pipeline, history, normalizers and events. */
import { devWarn } from '../../base/dev-warn.js';
import {
  docEquals,
  normalizeDoc,
  stableStringify,
  textContent,
  textblocks,
  tokensOf,
  type RichTextAttrIssue,
  type RichTextAttrPolicy,
  type RichTextNormalizationReport,
  type RichTextToken,
} from './rte-doc.js';
import {
  richTextCommands,
  runCommand,
  type RichTextCommandMap,
} from './rte-commands.js';
import {
  richTextSchema,
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';
import {
  RichTextMapping,
  RichTextStep,
  RichTextTransaction,
  applyTransaction,
  createState,
  mapSelection,
  mergeRanges,
  nearestTextPos,
  selEquals,
  selRange,
  textSel,
  validSelection,
  type RichTextOrigin,
  type RichTextSelection,
  type RichTextState,
} from './rte-state.js';

export interface RichTextHistoryEntry {
  steps: RichTextStep[];
  selBefore: RichTextSelection;
  selAfter: RichTextSelection;
  time: number;
  closed: boolean;
  /** True for a mark change, which never merges with typing. */
  formatting?: boolean;
}
export interface RichTextRejection {
  reason: string;
  origin: RichTextOrigin;
  transaction: RichTextTransaction;
}
export interface RichTextChangeEvent {
  value: RichTextNode;
  origin: RichTextOrigin;
  docChanged: boolean;
  changedRanges: { from: number; to: number }[];
  steps: ReturnType<RichTextStep['toJSON']>[];
}
export interface RichTextNormalizer {
  name: string;
  priority?: number;
  normalize(doc: RichTextNode, schema: RichTextSchema): RichTextNode | null;
}
export type RichTextTransactionFilter = (
  tr: RichTextTransaction,
  state: RichTextState,
) => boolean | string;
export type RichTextAppendTransaction = (
  trs: readonly RichTextTransaction[],
  oldState: RichTextState,
  newState: RichTextState,
) => RichTextTransaction | null | undefined;
export interface RichTextCoreOptions {
  schema?: RichTextSchema;
  value?: unknown;
  normalizeOnLoad?: boolean;
  strictMode?: boolean;
  attrPolicy?: RichTextAttrPolicy;
  historyDepth?: number;
  groupDelay?: number;
  clearHistoryOnExternal?: boolean;
  editable?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  allowApiChangesWhenReadOnly?: boolean;
  maxLength?: number;
  filterTransaction?: RichTextTransactionFilter | RichTextTransactionFilter[];
  appendTransaction?: RichTextAppendTransaction | RichTextAppendTransaction[];
  normalizers?: RichTextNormalizer[];
  deferDuringComposition?: boolean;
  changeDebounce?: number;
  coalesce?: boolean;
  commands?: RichTextCommandMap;
  atomBackspace?: 'select' | 'delete';
  appendIterationCap?: number;
  /** Keep the pending stored marks when the caret moves (default false: they are discarded). */
  keepStoredMarks?: boolean;
}
export type RichTextEventName =
  | 'transaction'
  | 'change'
  | 'selection'
  | 'rejected'
  | 'normalize'
  | 'ready'
  | 'editable'
  | 'composition'
  | 'attributeError'
  | 'error'
  | 'history';
type Listener = (payload: never) => void;

export class RichTextLoadError extends Error {
  constructor(
    message: string,
    readonly report: RichTextNormalizationReport,
  ) {
    super(message);
    this.name = 'RichTextLoadError';
  }
}

/** Builds a document from a string, node list, doc node or a versioned envelope. */
export function parseContent(
  value: unknown,
  schema: RichTextSchema,
): RichTextNode {
  if (value === undefined || value === null || value === '')
    return (
      schema.createDefault(schema.top) ?? { type: schema.top, content: [] }
    );
  if (typeof value === 'string') {
    const doc: RichTextNode = {
      type: schema.top,
      content: value.split(/\r?\n/).map((line) => ({
        type: schema.defaultBlock,
        content: line ? [{ type: 'text', text: line }] : [],
      })),
    };
    return doc;
  }
  if (Array.isArray(value))
    return value.length
      ? { type: schema.top, content: value as RichTextNode[] }
      : (schema.createDefault(schema.top) ?? { type: schema.top, content: [] });
  const obj = value as Record<string, unknown>;
  if (obj['format'] === 'warui-richtext' && obj['doc'])
    return obj['doc'] as RichTextNode;
  if (obj['type'] === schema.top || obj['type'] === 'doc')
    return { ...(obj as unknown as RichTextNode), type: schema.top };
  return { type: schema.top, content: [obj as unknown as RichTextNode] };
}

/** The smallest single replace step that turns `a` into `b`. */
export function diffStep(
  a: RichTextNode,
  b: RichTextNode,
): RichTextStep | null {
  const x = tokensOf(a);
  const y = tokensOf(b);
  const key = (t: RichTextToken): string => stableStringify(t);
  let start = 0;
  while (
    start < x.length &&
    start < y.length &&
    key(x[start]!) === key(y[start]!)
  )
    start++;
  let ex = x.length;
  let ey = y.length;
  while (ex > start && ey > start && key(x[ex - 1]!) === key(y[ey - 1]!)) {
    ex--;
    ey--;
  }
  if (ex === start && ey === start) return null;
  return new RichTextStep(start, ex, y.slice(start, ey));
}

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
  private load(value: unknown): RichTextNode {
    const raw = parseContent(value, this.schema);
    const errors = this.schema.validate(raw);
    if (this.options.strictMode && errors.length) {
      const entries = errors.map((e) => ({
        path: e.split(':')[0]!,
        rule: 'invalid',
        action: 'reject',
        detail: e,
      }));
      throw new RichTextLoadError(`Invalid document: ${errors.join('; ')}`, {
        changed: true,
        entries,
      });
    }
    if (this.options.normalizeOnLoad === false && !errors.length) return raw;
    const { doc, report } = normalizeDoc(this.schema, raw, {
      attrPolicy: this.options.attrPolicy ?? 'coerce',
      onAttrIssue: (i) => this.emit('attributeError', i),
    });
    this.loadReport = report;
    if (report.changed)
      queueMicrotask(() => this.emit('normalize', { report, origin: 'load' }));
    return doc;
  }
  get state(): RichTextState {
    return this.current;
  }
  get doc(): RichTextNode {
    return this.current.doc;
  }
  get isComposing(): boolean {
    return this.composing;
  }
  get editable(): boolean {
    return (
      (this.options.editable ?? true) &&
      !this.options.readOnly &&
      !this.options.disabled
    );
  }
  setMode(mode: {
    editable?: boolean;
    readOnly?: boolean;
    disabled?: boolean;
  }): void {
    Object.assign(this.options, mode);
    this.emit('editable', {
      editable: this.editable,
      readOnly: !!this.options.readOnly,
      disabled: !!this.options.disabled,
    });
  }
  on(event: RichTextEventName, fn: Listener): () => void {
    const set = this.listeners.get(event) ?? new Set();
    set.add(fn);
    this.listeners.set(event, set);
    return () => set.delete(fn);
  }
  emit(event: RichTextEventName, payload: unknown): void {
    for (const fn of [...(this.listeners.get(event) ?? [])])
      fn(payload as never);
  }
  getValue(): RichTextNode {
    return this.current.doc;
  }
  get text(): string {
    return textContent(this.current.doc);
  }
  get textLength(): number {
    return this.text.length;
  }
  createTransaction(): RichTextTransaction {
    return this.current.tr;
  }

  // history
  get history(): {
    readonly depth: number;
    readonly redoDepth: number;
    readonly groupDelay: number;
    readonly stack: readonly RichTextHistoryEntry[];
  } {
    const live = <T>(read: () => T): PropertyDescriptor => ({
      get: read,
      enumerable: true,
    });
    return Object.defineProperties(
      {} as {
        readonly depth: number;
        readonly redoDepth: number;
        readonly groupDelay: number;
        readonly stack: readonly RichTextHistoryEntry[];
      },
      {
        depth: live(() => this.undoStack.length),
        redoDepth: live(() => this.redoStack.length),
        groupDelay: live(() => this.options.groupDelay ?? 500),
        stack: live(() => this.undoStack),
      },
    );
  }
  canUndo(): boolean {
    return this.undoStack.length > 0;
  }
  canRedo(): boolean {
    return this.redoStack.length > 0;
  }
  closeHistoryGroup(): void {
    const last = this.undoStack[this.undoStack.length - 1];
    if (last) last.closed = true;
  }
  clearHistory(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.emit('history', { depth: 0 });
  }
  private record(
    tr: RichTextTransaction,
    selBefore: RichTextSelection,
    selAfter: RichTextSelection,
    from: number,
  ): void {
    const inverse = tr.steps
      .slice(from)
      .map((s, i) => s.invert(tr.removed[from + i]!))
      .reverse();
    if (!inverse.length) return;
    const last = this.undoStack[this.undoStack.length - 1];
    const delay = this.options.groupDelay ?? 500;
    const formatting = tr.getMeta('formatting') === true;
    const continues =
      last &&
      !last.closed &&
      !formatting &&
      !last.formatting &&
      delay > 0 &&
      tr.time - last.time <= delay &&
      !tr.getMeta('newHistoryGroup') &&
      selEquals(last.selAfter, selBefore);
    if (continues) {
      last.steps = [...inverse, ...last.steps];
      last.selAfter = selAfter;
      last.time = tr.time;
    } else
      this.undoStack.push({
        steps: inverse,
        selBefore,
        selAfter,
        time: tr.time,
        closed: false,
        ...(formatting ? { formatting } : {}),
      });
    const depth = this.options.historyDepth ?? 100;
    while (this.undoStack.length > depth) this.undoStack.shift();
    this.redoStack = [];
  }
  private rebase(mapping: RichTextMapping): void {
    const fix = (stack: RichTextHistoryEntry[]): RichTextHistoryEntry[] =>
      stack
        .map((e) => ({
          ...e,
          steps: e.steps
            .map((s) => s.mapThrough(mapping))
            .filter((s): s is RichTextStep => s !== null),
          selBefore: mapSelection(e.selBefore, mapping),
          selAfter: mapSelection(e.selAfter, mapping),
        }))
        .filter((e) => e.steps.length > 0);
    this.undoStack = fix(this.undoStack);
    this.redoStack = fix(this.redoStack);
  }
  private travel(
    from: RichTextHistoryEntry[],
    to: RichTextHistoryEntry[],
    origin: string,
  ): boolean {
    const entry = from[from.length - 1];
    if (!entry) return false;
    const tr = this.current.tr;
    for (const s of entry.steps) if (!tr.step(s)) return false;
    from.pop();
    tr.setMeta('addToHistory', false).setMeta('history', origin);
    const sel = validSelection(tr.doc, this.schema, entry.selBefore);
    tr.setSelection(sel);
    const selBefore = this.current.selection;
    this.commit(tr, 'history', { skipChecks: true });
    to.push({
      steps: tr.inverted(),
      selBefore,
      selAfter: sel,
      time: Date.now(),
      closed: true,
    });
    const keep = entry.selBefore;
    void keep;
    this.emit('history', {
      depth: this.undoStack.length,
      redoDepth: this.redoStack.length,
      action: origin,
    });
    return true;
  }
  undo(): boolean {
    return this.travel(this.undoStack, this.redoStack, 'undo');
  }
  redo(): boolean {
    return this.travel(this.redoStack, this.undoStack, 'redo');
  }

  // dispatch
  /** Applies a transaction through filters, normalization, appended transactions and history. */
  dispatch(tr: RichTextTransaction, origin?: RichTextOrigin): boolean {
    if (this.destroyed) return false;
    const o = origin ?? tr.getMeta<string>('origin') ?? 'api';
    return this.commit(tr, o);
  }
  private reject(
    tr: RichTextTransaction,
    reason: string,
    origin: RichTextOrigin,
  ): false {
    this.emit('rejected', {
      reason,
      origin,
      transaction: tr,
    } satisfies RichTextRejection);
    return false;
  }
  private commit(
    tr: RichTextTransaction,
    origin: RichTextOrigin,
    flags: { skipChecks?: boolean } = {},
  ): boolean {
    if (tr.before !== this.current && !flags.skipChecks) {
      // A transaction built on an older state: replay its steps on the current one.
      const replay = this.current.tr;
      for (const s of tr.steps) replay.step(s);
      if (tr.selection) replay.selection = tr.selection;
      for (const [k, v] of tr.meta) replay.meta.set(k, v);
      tr = replay;
    }
    if (tr.failed) return this.reject(tr, `step: ${tr.failed}`, origin);
    const changes = tr.docChanged;
    if (!flags.skipChecks) {
      const opts = this.options;
      if (changes) {
        if (opts.disabled) return this.reject(tr, 'disabled', origin);
        if (opts.readOnly || opts.editable === false) {
          const apiOk =
            opts.allowApiChangesWhenReadOnly &&
            (origin === 'api' || origin === 'external');
          if (
            origin === 'user' ||
            origin === 'paste' ||
            origin === 'drop' ||
            (!apiOk && origin !== 'external')
          )
            return this.reject(tr, 'readonly', origin);
        }
        if (
          this.composing &&
          this.options.deferDuringComposition !== false &&
          (origin === 'external' || origin === 'api')
        ) {
          this.deferred.push(() => void this.commit(tr, origin));
          return true;
        }
        if (opts.maxLength !== undefined && origin !== 'external') {
          const len = textContent(tr.doc).length;
          if (len > opts.maxLength && len > this.textLength)
            return this.reject(tr, 'maxLength', origin);
        }
        const filters = ([] as RichTextTransactionFilter[]).concat(
          opts.filterTransaction ?? [],
        );
        for (const f of filters) {
          const r = f(tr, this.current);
          if (r !== true)
            return this.reject(
              tr,
              typeof r === 'string' ? r : 'filtered',
              origin,
            );
        }
      }
    }
    const oldState = this.current;
    const stepStart = 0;
    const applied: RichTextTransaction[] = [tr];
    if (changes && !flags.skipChecks) {
      this.normalizeTransaction(tr);
      let next = createState(this.schema, tr.doc, undefined);
      const appenders = ([] as RichTextAppendTransaction[]).concat(
        this.options.appendTransaction ?? [],
      );
      const cap = this.options.appendIterationCap ?? 20;
      if (appenders.length) {
        let rounds = 0;
        for (let again = true; again;) {
          again = false;
          for (const fn of appenders) {
            const extra = fn(applied, oldState, next);
            if (extra && extra.docChanged) {
              if (++rounds > cap) {
                devWarn(
                  'war-rich-text-editor',
                  `appendTransaction did not settle after ${cap} iterations; stopping.`,
                );
                this.emit('error', { code: 'appendTransactionLoop', cap });
                again = false;
                break;
              }
              for (const s of extra.steps) tr.step(s);
              this.normalizeTransaction(tr);
              next = createState(this.schema, tr.doc, undefined);
              applied.push(extra);
              again = true;
            }
          }
        }
      }
    }
    if (tr.selection) {
      const base = tr.mapping.length;
      void base;
    }
    const before = oldState.selection;
    const next = applyTransaction(oldState, tr);
    if (
      changes &&
      origin !== 'remote' &&
      origin !== 'history' &&
      !flags.skipChecks
    )
      this.unconfirmed.push(...tr.steps);
    const merged = tr.getMeta<boolean>('addToHistory') !== false && changes;
    this.current = next;
    if (changes) {
      for (const p of this.tracked) p.update(tr.mapping);
      if (merged && !flags.skipChecks)
        this.record(tr, before, next.selection, stepStart);
      else if (!merged && !flags.skipChecks) this.rebase(tr.mapping);
    }
    this.finish(tr, oldState, origin, changes, applied);
    return true;
  }
  private normalizeTransaction(tr: RichTextTransaction): void {
    const base = tr.mapping.length;
    const selection = tr.selection;
    for (let round = 0; round < 12; round++) {
      let touched = false;
      const { doc, report } = normalizeDoc(this.schema, tr.doc, {
        attrPolicy: this.options.attrPolicy ?? 'coerce',
        onAttrIssue: (i: RichTextAttrIssue) => this.emit('attributeError', i),
      });
      if (report.changed) {
        const step = diffStep(tr.doc, doc);
        if (step) {
          tr.step(step);
          this.emit('normalize', { report, origin: 'transaction' });
          touched = true;
        }
      }
      const ns = [...(this.options.normalizers ?? [])].sort(
        (a, b) => (a.priority ?? 0) - (b.priority ?? 0),
      );
      for (const n of ns) {
        const st = this.normalizerState.get(n.name) ?? {
          hits: 0,
          disabled: false,
        };
        this.normalizerState.set(n.name, st);
        if (st.disabled) continue;
        const out = n.normalize(tr.doc, this.schema);
        if (out && !docEquals(out, tr.doc)) {
          const step = diffStep(tr.doc, out);
          if (step) {
            tr.step(step);
            st.hits++;
            touched = true;
            break;
          }
        }
      }
      if (!touched) break;
      if (round === 11) {
        for (const n of ns) {
          const st = this.normalizerState.get(n.name);
          if (st && st.hits > 0 && !st.disabled) st.disabled = true;
        }
        this.emit('error', { code: 'normalizerLoop' });
      }
    }
    if (selection && tr.mapping.length > base)
      tr.selection = mapSelection(selection, tr.mapping.slice(base));
  }
  private finish(
    tr: RichTextTransaction,
    oldState: RichTextState,
    origin: RichTextOrigin,
    changes: boolean,
    applied: RichTextTransaction[],
  ): void {
    this.emit('transaction', {
      transaction: tr,
      state: this.current,
      oldState,
      origin,
    });
    if (changes) {
      const event: RichTextChangeEvent = {
        value: this.current.doc,
        origin,
        docChanged: true,
        changedRanges: tr.changedRanges(),
        steps: tr.steps.map((s) => s.toJSON()),
      };
      if (origin !== 'external') this.queueChange(event, tr.mapping);
    }
    const { selection } = this.current;
    if (!selEquals(selection, oldState.selection) || changes)
      this.emit('selection', { selection, origin, docChanged: changes });
    void applied;
  }
  private queueChange(
    event: RichTextChangeEvent,
    mapping: RichTextMapping,
  ): void {
    const wait = this.options.changeDebounce ?? 0;
    if (!wait) return this.emit('change', event);
    if (this.pendingChange && this.options.coalesce !== false) {
      const prev = this.pendingChange;
      const moved = prev.changedRanges.map((r) => ({
        from: mapping.map(r.from, -1),
        to: mapping.map(r.to, 1),
      }));
      this.pendingChange = {
        ...event,
        changedRanges: mergeRanges([...moved, ...event.changedRanges]),
        steps: [...prev.steps, ...event.steps],
      };
    } else this.pendingChange = event;
    clearTimeout(this.changeTimer);
    this.changeTimer = setTimeout(() => this.flushChanges(), wait);
  }
  /** Emits any debounced change event now. */
  flushChanges(): void {
    clearTimeout(this.changeTimer);
    const e = this.pendingChange;
    this.pendingChange = null;
    if (e) this.emit('change', { ...e, value: this.current.doc });
  }

  // commands
  run(name: string, ...args: unknown[]): boolean {
    const r = runCommand(this.current, this.commands, name, args);
    if (!r.ok || !r.tr) return false;
    return this.dispatch(r.tr, 'api');
  }
  /** Runs a command as user input (blocked in read-only mode). */
  runAsUser(name: string, ...args: unknown[]): boolean {
    const r = runCommand(this.current, this.commands, name, args);
    if (!r.ok || !r.tr) return false;
    return this.dispatch(r.tr, 'user');
  }
  canExecute(name: string, ...args: unknown[]): boolean {
    return runCommand(this.current, this.commands, name, args).ok;
  }
  insertText(
    text: string,
    origin: RichTextOrigin = 'user',
    marks?: readonly RichTextMark[] | null,
  ): boolean {
    const r = runCommand(
      this.current,
      this.commands,
      'insertText',
      marks ? [text, marks] : [text],
    );
    if (!r.ok || !r.tr) return false;
    return this.dispatch(r.tr, origin);
  }

  // value
  /** Replaces the whole document (controlled value updates, loading). Returns false when unchanged. */
  setValue(
    value: unknown,
    options: { origin?: RichTextOrigin; keepHistory?: boolean } = {},
  ): boolean {
    const origin = options.origin ?? 'external';
    if (
      this.composing &&
      this.options.deferDuringComposition !== false &&
      origin === 'external'
    ) {
      this.deferred.push(() => void this.setValue(value, options));
      return true;
    }
    const doc = this.load(value);
    if (docEquals(doc, this.current.doc)) return false;
    const step = diffStep(this.current.doc, doc);
    if (!step) return false;
    const tr = this.current.tr;
    tr.step(step);
    tr.setMeta('origin', origin);
    const clear =
      origin === 'external' &&
      !options.keepHistory &&
      (this.options.clearHistoryOnExternal ?? true);
    if (clear) tr.setMeta('addToHistory', false);
    const ok = this.commit(tr, origin, { skipChecks: false });
    if (ok && clear) this.clearHistory();
    return ok;
  }

  // selection
  setSelection(sel: RichTextSelection, origin: RichTextOrigin = 'api'): void {
    const fixed = validSelection(this.current.doc, this.schema, sel);
    if (!selEquals(fixed, sel))
      devWarn(
        'war-rich-text-editor',
        `Selection ${JSON.stringify(sel)} is not valid in the document and was moved.`,
      );
    const tr = this.current.tr.setSelection(fixed);
    if (this.options.keepStoredMarks && this.current.storedMarks)
      tr.setStoredMarks(this.current.storedMarks);
    this.commit(tr, origin, { skipChecks: true });
  }
  setTextSelection(
    anchor: number,
    head = anchor,
    origin: RichTextOrigin = 'api',
  ): void {
    const size = tokensOf(this.current.doc).length;
    const clamp = (n: number): number => Math.min(size, Math.max(0, n));
    if (clamp(anchor) !== anchor || clamp(head) !== head)
      devWarn(
        'war-rich-text-editor',
        `Position ${anchor}-${head} is out of range 0-${size} and was clamped.`,
      );
    this.setSelection(textSel(clamp(anchor), clamp(head)), origin);
  }
  selectionRange(): { from: number; to: number } {
    return selRange(this.current.selection, this.current.doc);
  }
  /** A tracked position that follows edits (bookmarks and external anchors). */
  trackPosition(pos: number, assoc = 1): RichTextTrackedPosition {
    const t = new RichTextTrackedPosition(pos, assoc, (x) =>
      this.tracked.delete(x),
    );
    this.tracked.add(t);
    return t;
  }
  getBookmark(): RichTextBookmark {
    const { selection } = this.current;
    if (selection.type !== 'text')
      return { selection, anchor: null, head: null };
    return {
      selection,
      anchor: this.trackPosition(selection.anchor!),
      head: this.trackPosition(selection.head!),
    };
  }
  restoreBookmark(b: RichTextBookmark): void {
    if (b.anchor && b.head) {
      this.setSelection(textSel(b.anchor.pos, b.head.pos));
      b.anchor.dispose();
      b.head.dispose();
    } else this.setSelection(b.selection);
  }
  nearest(pos: number): number | null {
    return nearestTextPos(this.current.doc, this.schema, pos);
  }

  /** Moves a gap cursor (between non-text blocks) one step. Returns true when it moved. */
  moveGap(dir: -1 | 1): boolean {
    const { doc, selection: sel } = this.current;
    const toks = tokensOf(doc);
    const isTextOpen = (i: number): boolean =>
      toks[i]?.k === 'o' &&
      !!this.schema.nodes[(toks[i] as { type: string }).type]?.isTextblock;
    const closesTextblock = (closeIdx: number): boolean => {
      let depth = 0;
      for (let i = closeIdx; i >= 0; i--) {
        if (toks[i]!.k === 'c') depth++;
        else if (toks[i]!.k === 'o' && --depth === 0) return isTextOpen(i);
      }
      return true;
    };
    const blockLike = (i: number, forward: boolean): boolean => {
      const t = toks[i];
      if (!t) return false;
      if (t.k === 'l') return !this.schema.nodes[t.type]?.isInline;
      if (forward) return t.k === 'o' && !isTextOpen(i);
      return t.k === 'c' && !closesTextblock(i);
    };
    const gap = (pos: number): boolean => {
      this.setSelection({ type: 'gap', pos }, 'user');
      return true;
    };
    if (sel.type === 'text' && sel.anchor === sel.head) {
      const pos = sel.head!;
      const block = textblocks(doc, this.schema).find(
        (b) => b.start <= pos && pos <= b.end,
      );
      if (!block) return false;
      if (dir > 0 && pos === block.end && blockLike(block.end + 1, true))
        return gap(block.end + 1);
      if (dir < 0 && pos === block.start && blockLike(block.open - 1, false))
        return gap(block.open);
      return false;
    }
    if (sel.type === 'node') {
      const { from, to } = selRange(sel, doc);
      return gap(dir < 0 ? from : to);
    }
    if (sel.type === 'gap') {
      const pos = sel.pos!;
      if (dir > 0) {
        if (isTextOpen(pos))
          return (this.setSelection(textSel(pos + 1), 'user'), true);
        if (toks[pos]?.k === 'l' || toks[pos]?.k === 'o')
          return (this.setSelection({ type: 'node', from: pos }, 'user'), true);
      } else {
        const prev = toks[pos - 1];
        if (prev?.k === 'c' && closesTextblock(pos - 1))
          return (this.setSelection(textSel(pos - 1), 'user'), true);
        if (prev?.k === 'l')
          return (
            this.setSelection({ type: 'node', from: pos - 1 }, 'user'),
            true
          );
      }
    }
    return false;
  }

  // collaboration helpers (the library never opens a connection)
  private confirmedVersion = 0;
  private unconfirmed: RichTextStep[] = [];
  /** Number of remote steps applied. */
  getVersion(): number {
    return this.confirmedVersion;
  }
  /** Local steps not yet acknowledged by the channel. */
  get pendingSteps(): readonly RichTextStep[] {
    return this.unconfirmed;
  }
  /** Marks the first `count` local steps as acknowledged. */
  acknowledge(count: number): void {
    this.unconfirmed = this.unconfirmed.slice(count);
    this.confirmedVersion += count;
  }
  /** Applies steps from another client, rebasing local unconfirmed steps over them. */
  applyRemoteSteps(remote: readonly RichTextStep[]): boolean {
    let local = this.unconfirmed;
    for (const r of remote) {
      const through = new RichTextMapping(local.map((u) => u.map));
      const moved = r.mapThrough(through, -1);
      const rmap = new RichTextMapping([r.map]);
      local = local
        .map((u) => u.mapThrough(rmap, 1))
        .filter((u): u is RichTextStep => u !== null);
      if (moved) {
        const tr = this.current.tr;
        if (!tr.step(moved)) return false;
        tr.setMeta('addToHistory', false).setMeta('remote', true);
        this.commit(tr, 'remote', { skipChecks: true });
        this.rebaseOnly(tr.mapping);
      }
    }
    this.unconfirmed = local;
    this.confirmedVersion += remote.length;
    return true;
  }
  private rebaseOnly(mapping: RichTextMapping): void {
    this.rebase(mapping);
  }

  // composition
  compositionStart(): void {
    this.composing = true;
    this.emit('composition', { composing: true });
  }
  compositionEnd(): void {
    this.composing = false;
    this.emit('composition', { composing: false });
    const queue = this.deferred;
    this.deferred = [];
    for (const f of queue) f();
  }
  destroy(): void {
    this.destroyed = true;
    clearTimeout(this.changeTimer);
    this.listeners.clear();
    this.tracked.clear();
    this.undoStack = [];
    this.redoStack = [];
    this.deferred = [];
  }
  /** Marks currently active for typing. */
  get storedMarks(): RichTextMark[] | null {
    return this.current.storedMarks;
  }
}
/**
 * Transforms a sequence of steps over another sequence made on the same base document.
 * `assoc` decides where inserts at the same position land (1: after `over`).
 */
export function rebaseSteps(
  steps: readonly RichTextStep[],
  over: readonly RichTextStep[],
  assoc = 1,
): RichTextStep[] {
  let o = [...over];
  const out: RichTextStep[] = [];
  for (const s of steps) {
    const moved = s.mapThrough(new RichTextMapping(o.map((x) => x.map)), assoc);
    const sm = new RichTextMapping([s.map]);
    o = o
      .map((x) => x.mapThrough(sm, -assoc))
      .filter((x): x is RichTextStep => x !== null);
    if (moved) out.push(moved);
  }
  return out;
}
export class RichTextTrackedPosition {
  deleted = false;
  constructor(
    public pos: number,
    readonly assoc: number,
    private readonly onDispose: (t: RichTextTrackedPosition) => void,
  ) {}
  update(mapping: RichTextMapping): void {
    const r = mapping.mapResult(this.pos, this.assoc);
    this.pos = r.pos;
    if (r.deleted) this.deleted = true;
  }
  dispose(): void {
    this.onDispose(this);
  }
}
export interface RichTextBookmark {
  selection: RichTextSelection;
  anchor: RichTextTrackedPosition | null;
  head: RichTextTrackedPosition | null;
}
