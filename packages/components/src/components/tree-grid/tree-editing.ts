import type { PropertyDeclarations, PropertyValues } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import {
  nodeState,
  treeRead,
  treeStr,
  type TreeNode,
  type TreeRow,
} from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';

export type TreeEditMode = 'none' | 'cell' | 'row' | 'batch';
export type TreeEditorType =
  'text' | 'number' | 'date' | 'select' | 'checkbox' | 'custom';

export interface TreeEditorContext {
  value: unknown;
  node: TreeNode;
  column: TreeColumnDef;
  row: unknown;
  setValue(value: unknown): void;
  commit(): void;
  cancel(): void;
  focus(): void;
}

export interface TreeEditPath {
  id: string;
  path: string[];
  field?: string;
  oldValue?: unknown;
  newValue?: unknown;
  mode: TreeEditMode;
}

export interface TreeValidationIssue {
  id: string;
  path: string[];
  field?: string;
  message: string;
  severity: 'error' | 'warning';
  kind: 'invalid' | 'unavailable';
  scope: 'cell' | 'row';
}

export interface TreeValidatorContext {
  node: TreeNode;
  row: unknown;
  column: TreeColumnDef;
  field: string;
  signal: AbortSignal;
}
export type TreeValidatorResult =
  | string
  | boolean
  | null
  | undefined
  | { message: string; severity?: 'error' | 'warning' };
export type TreeValidator = (
  value: unknown,
  context: TreeValidatorContext,
) => TreeValidatorResult;
export type TreeAsyncValidator = (
  value: unknown,
  context: TreeValidatorContext,
) => Promise<TreeValidatorResult>;
export type TreeStructureValidator = (
  node: TreeNode,
  context: { parent: TreeNode | undefined; children: TreeNode[] },
) => TreeValidatorResult;

export interface TreeChange {
  id: string;
  field: string;
  oldValue: unknown;
  newValue: unknown;
}
export interface TreeChangeSet {
  added: { id: string; parentId: string | null }[];
  updated: (TreeChange & { parentId: string | null })[];
  deleted: { id: string; parentId: string | null }[];
}

export interface TreeUndoRedoOptions {
  enabled?: boolean;
  limit?: number;
}
export interface TreeClipboardOptions {
  copy?: boolean;
  paste?: boolean;
  includeDescendants?: boolean;
  indentFormat?: 'spaces' | 'tabs';
  includeHeaders?: boolean;
  formats?: readonly ('text' | 'json' | 'tsv')[];
  pasteMode?: 'children' | 'siblings' | 'overwrite';
  parseHierarchy?: boolean;
  indentDetection?: boolean;
}

export interface TreeEditingProps {
  editMode?: TreeEditMode;
  editTriggers?: readonly ('click' | 'dblclick' | 'f2' | 'enter')[];
  commitOnBlur?: boolean;
  startEditOnType?: boolean;
  enterNavigation?: 'down' | 'right' | 'stay';
  tabNavigation?: boolean;
  skipReadOnlyOnTab?: boolean;
  wrapTab?: boolean;
  rowEditActions?: boolean;
  commitOnRowBlur?: boolean;
  allowMultipleRowEdits?: boolean;
  validationMode?: 'commit' | 'input';
  errorDisplay?: 'inline' | 'tooltip' | 'none';
  blockCommitOnError?: boolean;
  asyncValidationDebounce?: number;
  commitWhilePending?: boolean;
  rowValidators?: readonly TreeStructureValidator[];
  treeValidators?: readonly TreeStructureValidator[];
  revalidateAncestors?: boolean;
  validationSummary?: boolean;
  trackChanges?: boolean;
  dirtyIndicator?: 'cell' | 'row' | 'none';
  dirtyPropagation?: boolean;
  highlightPending?: boolean;
  batchToolbar?: boolean;
  undoRedo?: TreeUndoRedoOptions;
  newNodeFactory?: (parent: TreeNode | undefined) => Record<string, unknown>;
  childInsertPosition?: 'first' | 'last';
  autoExpandOnAdd?: boolean;
  editOnAdd?: boolean;
  allowRootInsert?: boolean;
  confirmDelete?:
    boolean | ((message: string, ids: string[]) => boolean | Promise<boolean>);
  deleteFocusTarget?: 'next' | 'previous' | 'parent';
  deleteReporting?: 'all' | 'root';
  isCellEditable?: (node: TreeNode, column: TreeColumnDef) => boolean;
  canAddChild?: (node: TreeNode) => boolean;
  canAddSibling?: (node: TreeNode) => boolean;
  canDelete?: (node: TreeNode) => boolean;
  permissionInheritance?: boolean;
  readOnlyField?: string;
  clipboard?: TreeClipboardOptions;
  pasteInvalidPolicy?: 'abort' | 'skip';
  persistMode?: 'manual' | 'auto';
  optimisticUpdates?: boolean;
  saveOperation?: (operation: TreeSaveOperation) => Promise<unknown>;
}

export interface TreeSaveOperation {
  opId: number;
  type: 'update' | 'add' | 'delete';
  id: string;
  parentId: string | null;
  changes?: TreeChange[];
  data?: unknown;
}

interface Entry {
  undo(): void;
  redo(): void;
}

export const treeFieldOf = (def: TreeColumnDef, id: string): string =>
  def.field ?? def.id ?? id;

const write = (row: unknown, path: string, value: unknown): void => {
  if (row === null || typeof row !== 'object') return;
  const parts = path.split('.');
  let cur = row as Record<string, unknown>;
  if (!(path in cur) && parts.length > 1) {
    for (const p of parts.slice(0, -1)) {
      const next = cur[p];
      if (next === null || typeof next !== 'object') cur[p] = {};
      cur = cur[p] as Record<string, unknown>;
    }
    cur[parts[parts.length - 1]!] = value;
    return;
  }
  cur[path] = value;
};

const same = (a: unknown, b: unknown): boolean =>
  a instanceof Date && b instanceof Date
    ? a.getTime() === b.getTime()
    : Object.is(a, b);

export const ck = (id: string, col: string): string => `${id}\u0000${col}`;

/** Editing, validation, dirty tracking, history and structure of the tree grid. */
export class TreeEditing {
  static properties: PropertyDeclarations = {
    editMode: { attribute: 'edit-mode' },
    editTriggers: { attribute: false },
    commitOnBlur: { attribute: 'commit-on-blur', type: Boolean },
    startEditOnType: { attribute: 'start-edit-on-type', type: Boolean },
    enterNavigation: { attribute: 'enter-navigation' },
    tabNavigation: { attribute: 'tab-navigation', type: Boolean },
    skipReadOnlyOnTab: { attribute: 'skip-read-only-on-tab', type: Boolean },
    wrapTab: { attribute: 'wrap-tab', type: Boolean },
    rowEditActions: { attribute: 'row-edit-actions', type: Boolean },
    commitOnRowBlur: { attribute: 'commit-on-row-blur', type: Boolean },
    allowMultipleRowEdits: {
      attribute: 'allow-multiple-row-edits',
      type: Boolean,
    },
    validationMode: { attribute: 'validation-mode' },
    errorDisplay: { attribute: 'error-display' },
    blockCommitOnError: { attribute: 'block-commit-on-error', type: Boolean },
    asyncValidationDebounce: {
      attribute: 'async-validation-debounce',
      type: Number,
    },
    commitWhilePending: { attribute: 'commit-while-pending', type: Boolean },
    rowValidators: { attribute: false },
    treeValidators: { attribute: false },
    revalidateAncestors: { attribute: 'revalidate-ancestors', type: Boolean },
    validationSummary: { attribute: 'validation-summary', type: Boolean },
    trackChanges: { attribute: 'track-changes', type: Boolean },
    dirtyIndicator: { attribute: 'dirty-indicator' },
    dirtyPropagation: { attribute: 'dirty-propagation', type: Boolean },
    highlightPending: { attribute: 'highlight-pending', type: Boolean },
    batchToolbar: { attribute: 'batch-toolbar', type: Boolean },
    undoRedo: { attribute: false },
    newNodeFactory: { attribute: false },
    childInsertPosition: { attribute: 'child-insert-position' },
    autoExpandOnAdd: { attribute: 'auto-expand-on-add', type: Boolean },
    editOnAdd: { attribute: 'edit-on-add', type: Boolean },
    allowRootInsert: { attribute: 'allow-root-insert', type: Boolean },
    confirmDelete: { attribute: false },
    deleteFocusTarget: { attribute: 'delete-focus-target' },
    deleteReporting: { attribute: 'delete-reporting' },
    isCellEditable: { attribute: false },
    canAddChild: { attribute: false },
    canAddSibling: { attribute: false },
    canDelete: { attribute: false },
    permissionInheritance: {
      attribute: 'permission-inheritance',
      type: Boolean,
    },
    readOnlyField: { attribute: 'read-only-field' },
    clipboard: { attribute: false },
    pasteInvalidPolicy: { attribute: 'paste-invalid-policy' },
    persistMode: { attribute: 'persist-mode' },
    optimisticUpdates: { attribute: 'optimistic-updates', type: Boolean },
    saveOperation: { attribute: false },
  };

  /** Draft values of open editors, by cell key. */
  drafts = new Map<string, unknown>();
  /** Open editors: cell mode holds one, row mode holds all cells of rows. */
  cell: { id: string; col: string } | undefined;
  rows = new Map<string, Map<string, unknown>>();
  changes = new Map<string, TreeChange>();
  added = new Set<string>();
  deleted: { id: string; parentId: string | null }[] = [];
  issues = new Map<string, TreeValidationIssue>();
  pending = new Set<string>();
  announcement = '';
  focusCell: { id: string; col: string } | undefined;
  rev = 0;
  private history: Entry[] = [];
  private cursor = 0;
  private tx: Entry[][] = [];
  private lastDirty = false;
  private counter = 0;
  private tokens = new Map<string, { n: number; abort: AbortController }>();
  private ops = new Map<
    number,
    {
      op: TreeSaveOperation;
      rollback: () => void;
      reapply: () => void;
      failed: boolean;
      rolledBack: boolean;
    }
  >();
  private opSeq = 0;
  readonly idMap = new Map<string, string>();

  constructor(readonly grid: WarTreeGrid) {}

  get g(): WarTreeGrid & TreeEditingProps {
    return this.grid;
  }
  fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }
  sync(changed: PropertyValues): void {
    void changed;
  }
  dispose(): void {
    for (const t of this.tokens.values()) t.abort.abort();
    this.tokens.clear();
  }
  bump(): void {
    this.rev++;
    this.grid.requestUpdate();
  }

  get mode(): TreeEditMode {
    const m = this.g.editMode;
    return m === 'cell' || m === 'row' || m === 'batch' ? m : 'none';
  }

  // ------------------------------------------------------------- lookups

  leaf(col: string) {
    return this.grid.colsUi.cols.leaves(true).find((l) => l.id === col);
  }
  fieldOf(col: string): string {
    const l = this.leaf(col);
    return l ? treeFieldOf(l.def, l.id) : col;
  }
  node(id: string): TreeNode | undefined {
    return this.grid.model.getNode(id);
  }
  pathOf(id: string): string[] {
    const out: string[] = [];
    for (let n = this.node(id); n; n = nodeState(n).parent) out.unshift(n.id);
    return out;
  }
  parentId(id: string): string | null {
    return this.node(id)?.parent?.id ?? null;
  }
  /** The value the grid shows: a pending batch value wins over the data. */
  valueAt(id: string, col: string): unknown {
    const node = this.node(id);
    if (!node) return undefined;
    const c = this.changes.get(ck(id, col));
    if (c && this.mode === 'batch') return c.newValue;
    const leaf = this.leaf(col);
    if (leaf?.def.valueGetter) return leaf.def.valueGetter(node.row);
    return treeRead(node.row, this.fieldOf(col));
  }
  /** A copy of the row with pending batch values applied. */
  viewRow(id: string, row: unknown): unknown {
    if (this.mode !== 'batch' || this.changes.size === 0) return row;
    let copy: Record<string, unknown> | undefined;
    for (const c of this.changes.values()) {
      if (c.id !== id) continue;
      copy ??= { ...(row as Record<string, unknown>) };
      write(copy, c.field, c.newValue);
    }
    return copy ?? row;
  }
  editorOf(def: TreeColumnDef): TreeEditorType | undefined {
    const e = (def as { editor?: unknown }).editor;
    if (typeof e === 'string') return e as TreeEditorType;
    if ((def as { editorSlot?: unknown }).editorSlot) return 'custom';
    if (def.type === 'number' || def.type === 'currency') return 'number';
    if (def.type === 'date') return 'date';
    if (def.type === 'boolean') return 'checkbox';
    return 'text';
  }

  // --------------------------------------------------------- permissions

  private denied(action: string, id: string, reason: string): false {
    this.fire('permission-denied', { action, id, reason });
    return false;
  }
  nodeReadOnly(node: TreeNode): boolean {
    const f = this.g.readOnlyField ?? 'readOnly';
    const own = treeRead(node.row, f);
    if (own === true) return true;
    if (own === false) return false;
    if (this.g.permissionInheritance)
      for (let n = node.parent; n; n = n.parent) {
        const v = treeRead(n.row, f);
        if (v === true) return true;
        if (v === false) return false;
      }
    return false;
  }
  editable(id: string, col: string): boolean {
    const node = this.node(id);
    const leaf = this.leaf(col);
    if (!node || !leaf || this.mode === 'none') return false;
    const e = (leaf.def as { editable?: boolean }).editable;
    if (e !== true) return false;
    if (this.nodeReadOnly(node)) return false;
    try {
      return this.g.isCellEditable
        ? !!this.g.isCellEditable(node, leaf.def)
        : true;
    } catch {
      return false;
    }
  }
  canDeleteSubtree(id: string): { ok: boolean; blocking: string[] } {
    const blocking: string[] = [];
    const node = this.node(id);
    if (!node) return { ok: false, blocking };
    this.grid.walkSubtree(id, (n) => {
      if (this.nodeReadOnly(n) && !this.g.canDelete) blocking.push(n.id);
      else if (this.g.canDelete && !this.g.canDelete(n)) blocking.push(n.id);
    });
    return { ok: blocking.length === 0, blocking };
  }

  // ------------------------------------------------------ dirty tracking

  private notifyDirty(): void {
    const d = this.isDirty();
    if (d !== this.lastDirty) {
      this.lastDirty = d;
      this.fire('dirty-state-change', { dirty: d });
    }
    this.bump();
  }
  isDirty(): boolean {
    return (
      this.changes.size > 0 || this.added.size > 0 || this.deleted.length > 0
    );
  }
  hasPendingChanges(): boolean {
    return this.mode === 'batch' && this.changes.size > 0;
  }
  getDirtyNodes(): string[] {
    const out = new Set<string>();
    for (const c of this.changes.values()) out.add(c.id);
    for (const a of this.added) out.add(a);
    return [...out];
  }
  dirtyAncestors(): Set<string> {
    const out = new Set<string>();
    for (const id of this.getDirtyNodes())
      for (let n = this.node(id)?.parent; n; n = n.parent) out.add(n.id);
    return out;
  }
  isCellDirty(id: string, col: string): boolean {
    return this.changes.has(ck(id, col));
  }
  getChangeSet(): TreeChangeSet {
    return {
      added: [...this.added].map((id) => ({ id, parentId: this.parentId(id) })),
      updated: [...this.changes.values()].map((c) => ({
        ...c,
        parentId: this.parentId(c.id),
      })),
      deleted: this.deleted.map((d) => ({ ...d })),
    };
  }
  getPendingChanges(): TreeChange[] {
    return [...this.changes.values()].map((c) => ({ ...c }));
  }
  markClean(): void {
    this.changes.clear();
    this.added.clear();
    this.deleted = [];
    this.notifyDirty();
  }
  private track(
    id: string,
    col: string,
    oldValue: unknown,
    newValue: unknown,
  ): void {
    if (this.g.trackChanges === false && this.mode !== 'batch') return;
    const key = ck(id, col);
    const prev = this.changes.get(key);
    const original = prev ? prev.oldValue : oldValue;
    if (same(original, newValue)) this.changes.delete(key);
    else
      this.changes.set(key, {
        id,
        field: this.fieldOf(col),
        oldValue: original,
        newValue,
      });
  }

  // -------------------------------------------------------------- history

  get history_enabled(): boolean {
    return this.g.undoRedo?.enabled !== false;
  }
  private push(entry: Entry): void {
    if (!this.history_enabled) return;
    const group = this.tx[this.tx.length - 1];
    if (group) {
      group.push(entry);
      return;
    }
    this.history.length = this.cursor;
    this.history.push(entry);
    const limit = this.g.undoRedo?.limit ?? 100;
    while (this.history.length > limit) this.history.shift();
    this.cursor = this.history.length;
    this.fire('history-change', this.historyState());
  }
  historyState() {
    return {
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
      size: this.history.length,
    };
  }
  beginTransaction(): void {
    this.tx.push([]);
  }
  endTransaction(): void {
    const group = this.tx.pop();
    if (!group || group.length === 0) return;
    this.push({
      undo: () => [...group].reverse().forEach((e) => e.undo()),
      redo: () => group.forEach((e) => e.redo()),
    });
  }
  /** Runs `fn` as one history step. */
  batch<T>(fn: () => T): T {
    this.beginTransaction();
    try {
      return fn();
    } finally {
      this.endTransaction();
    }
  }
  canUndo(): boolean {
    return this.history_enabled && this.cursor > 0;
  }
  canRedo(): boolean {
    return this.history_enabled && this.cursor < this.history.length;
  }
  undo(): boolean {
    if (!this.canUndo()) return false;
    this.history[--this.cursor]!.undo();
    this.fire('history-change', this.historyState());
    return true;
  }
  redo(): boolean {
    if (!this.canRedo()) return false;
    this.history[this.cursor++]!.redo();
    this.fire('history-change', this.historyState());
    return true;
  }
  clearHistory(): void {
    this.history = [];
    this.cursor = 0;
    this.fire('history-change', this.historyState());
  }

  // ------------------------------------------------------------ cell data

  /** Writes a value (or a pending batch value) and tracks it. */
  writeCell(
    id: string,
    col: string,
    value: unknown,
    options: { history?: boolean; persist?: boolean } = {},
  ): boolean {
    const node = this.node(id);
    if (!node) return false;
    const old = this.valueAt(id, col);
    if (same(old, value)) return false;
    const apply = (v: unknown, from: unknown): void => {
      this.track(id, col, from, v);
      if (this.mode === 'batch') this.notifyDirty();
      else {
        write(node.row, this.fieldOf(col), v);
        this.grid.applyTransaction({ update: [node.row] });
        this.notifyDirty();
      }
    };
    apply(value, old);
    if (options.history !== false)
      this.push({
        undo: () => apply(old, value),
        redo: () => apply(value, old),
      });
    if (options.persist !== false && this.mode !== 'batch')
      this.persist(
        'update',
        id,
        [{ id, field: this.fieldOf(col), oldValue: old, newValue: value }],
        () => apply(old, value),
        () => apply(value, old),
      );
    return true;
  }

  // ----------------------------------------------------------- validation

  private ctx(
    id: string,
    col: string,
    signal: AbortSignal,
  ): TreeValidatorContext {
    const node = this.node(id)!;
    const leaf = this.leaf(col)!;
    return {
      node,
      row: node.row,
      column: leaf.def,
      field: this.fieldOf(col),
      signal,
    };
  }
  private asIssue(
    r: TreeValidatorResult,
  ): { message: string; severity: 'error' | 'warning' } | undefined {
    if (r === undefined || r === null || r === true) return undefined;
    if (r === false) return { message: 'Invalid value', severity: 'error' };
    if (typeof r === 'string')
      return r ? { message: r, severity: 'error' } : undefined;
    return { message: r.message, severity: r.severity ?? 'error' };
  }
  private setIssue(
    key: string,
    issue: TreeValidationIssue | undefined,
    value?: unknown,
  ): void {
    const had = this.issues.get(key);
    if (issue) this.issues.set(key, issue);
    else this.issues.delete(key);
    if (issue && (!had || had.message !== issue.message))
      this.fire('validation-fail', { ...issue, value });
    else if (!issue && had)
      this.fire('validation-pass', {
        id: had.id,
        field: had.field,
        path: had.path,
        scope: had.scope,
      });
  }
  /** Runs the synchronous validators; the first failure wins. */
  validateSync(
    id: string,
    col: string,
    value: unknown,
  ): TreeValidationIssue | undefined {
    const leaf = this.leaf(col);
    if (!leaf) return undefined;
    const list =
      (leaf.def as { validators?: readonly TreeValidator[] }).validators ?? [];
    const signal = new AbortController().signal;
    for (const v of list) {
      let r: TreeValidatorResult;
      try {
        r = v(value, this.ctx(id, col, signal));
      } catch (error) {
        r = String(error);
      }
      const i = this.asIssue(r);
      if (i)
        return {
          id,
          path: this.pathOf(id),
          field: this.fieldOf(col),
          message: i.message,
          severity: i.severity,
          kind: 'invalid',
          scope: 'cell',
        };
    }
    return undefined;
  }
  hasAsync(col: string): boolean {
    const a = (this.leaf(col)?.def as { asyncValidators?: readonly unknown[] })
      ?.asyncValidators;
    return !!a && a.length > 0;
  }
  /** Runs async validators; a newer run aborts the earlier one. */
  async validateAsync(
    id: string,
    col: string,
    value: unknown,
  ): Promise<TreeValidationIssue | undefined> {
    const key = ck(id, col);
    this.tokens.get(key)?.abort.abort();
    const abort = new AbortController();
    const n = (this.tokens.get(key)?.n ?? 0) + 1;
    this.tokens.set(key, { n, abort });
    const stale = () => this.tokens.get(key)?.n !== n || abort.signal.aborted;
    this.pending.add(key);
    this.fire('validation-pending', {
      id,
      field: this.fieldOf(col),
      pending: true,
    });
    this.bump();
    const wait = this.g.asyncValidationDebounce ?? 0;
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const done = (): void => {
      if (this.tokens.get(key)?.n === n) {
        this.pending.delete(key);
        this.tokens.delete(key);
        this.bump();
      }
    };
    if (stale()) return undefined;
    const list =
      (
        this.leaf(col)?.def as {
          asyncValidators?: readonly TreeAsyncValidator[];
        }
      )?.asyncValidators ?? [];
    let found: TreeValidationIssue | undefined;
    for (const v of list) {
      try {
        const r = this.asIssue(await v(value, this.ctx(id, col, abort.signal)));
        if (stale()) return undefined;
        if (r) {
          found = {
            id,
            path: this.pathOf(id),
            field: this.fieldOf(col),
            message: r.message,
            severity: r.severity,
            kind: 'invalid',
            scope: 'cell',
          };
          break;
        }
      } catch {
        if (stale()) return undefined;
        found = {
          id,
          path: this.pathOf(id),
          field: this.fieldOf(col),
          message: 'Could not validate',
          severity: 'error',
          kind: 'unavailable',
          scope: 'cell',
        };
        break;
      }
    }
    done();
    this.setIssue(key, found, value);
    return found;
  }
  /** Validates a value without committing: sync first, then async. */
  validateValue(
    id: string,
    col: string,
    value: unknown,
  ):
    TreeValidationIssue | undefined | Promise<TreeValidationIssue | undefined> {
    const key = ck(id, col);
    const sync = this.validateSync(id, col, value);
    if (sync) {
      this.tokens.get(key)?.abort.abort();
      this.tokens.delete(key);
      this.pending.delete(key);
      this.setIssue(key, sync, value);
      return sync;
    }
    if (this.hasAsync(col)) return this.validateAsync(id, col, value);
    this.setIssue(key, undefined, value);
    return undefined;
  }
  getValidationErrors(): TreeValidationIssue[] {
    return [...this.issues.values()].map((i) => ({ ...i }));
  }
  blocking(issue: TreeValidationIssue | undefined): boolean {
    return (
      !!issue &&
      issue.severity === 'error' &&
      this.g.blockCommitOnError !== false
    );
  }
  /** Row-level and tree validators for one node. */
  revalidateNode(id: string): TreeValidationIssue[] {
    const node = this.node(id);
    if (!node) return [];
    const key = `row\u0000${id}`;
    const list = [
      ...(this.g.rowValidators ?? []),
      ...(this.g.treeValidators ?? []),
    ];
    let found: TreeValidationIssue | undefined;
    const kids = nodeState(node).children;
    for (const v of list) {
      let r: TreeValidatorResult;
      try {
        r = v(node, { parent: node.parent, children: [...kids] });
      } catch (e) {
        r = String(e);
      }
      const i = this.asIssue(r);
      if (i) {
        found = {
          id,
          path: this.pathOf(id),
          message: i.message,
          severity: i.severity,
          kind: 'invalid',
          scope: 'row',
        };
        break;
      }
    }
    this.setIssue(key, found);
    this.bump();
    return found ? [found] : [];
  }
  revalidateAfterEdit(id: string): void {
    if (!this.g.rowValidators?.length && !this.g.treeValidators?.length) return;
    this.revalidateNode(id);
    if (this.g.revalidateAncestors)
      for (let n = this.node(id)?.parent; n; n = n.parent)
        this.revalidateNode(n.id);
  }

  // ---------------------------------------------------------- persistence

  private persist(
    type: TreeSaveOperation['type'],
    id: string,
    changes: TreeChange[] | undefined,
    rollback: () => void,
    reapply: () => void,
    data?: unknown,
  ): void {
    const fn =
      this.g.saveOperation ??
      (
        this.grid.dataSource as
          { save?: TreeEditingProps['saveOperation'] } | undefined
      )?.save;
    if (!fn || this.g.persistMode !== 'auto') return;
    const op: TreeSaveOperation = {
      opId: ++this.opSeq,
      type,
      id,
      parentId: this.parentId(id),
      ...(changes ? { changes } : {}),
      ...(data !== undefined ? { data } : {}),
    };
    this.ops.set(op.opId, {
      op,
      rollback,
      reapply,
      failed: false,
      rolledBack: false,
    });
    this.submit(op.opId, fn);
  }
  private submit(
    opId: number,
    fn: NonNullable<TreeEditingProps['saveOperation']>,
  ): void {
    const rec = this.ops.get(opId);
    if (!rec) return;
    rec.failed = false;
    this.fire('save-start', { ...rec.op });
    fn(rec.op).then(
      (result) => {
        this.ops.delete(opId);
        const serverId = (result as { id?: unknown } | undefined)?.id;
        if (
          rec.op.type === 'add' &&
          (typeof serverId === 'string' || typeof serverId === 'number')
        )
          this.remapId(rec.op.id, String(serverId));
        this.fire('save-success', { ...rec.op, result });
      },
      (error: unknown) => {
        rec.failed = true;
        if (this.g.optimisticUpdates !== false && !rec.rolledBack) {
          rec.rollback();
          rec.rolledBack = true;
        }
        this.fire('save-error', { ...rec.op, error });
      },
    );
  }
  retrySave(opId?: number): number {
    const fn = this.g.saveOperation;
    let n = 0;
    for (const [id, rec] of this.ops)
      if (rec.failed && (opId === undefined || opId === id) && fn) {
        if (rec.rolledBack) {
          rec.reapply();
          rec.rolledBack = false;
        }
        this.submit(id, fn);
        n++;
      }
    return n;
  }
  rollbackNode(id: string): number {
    let n = 0;
    for (const [opId, rec] of this.ops)
      if (rec.op.id === id && rec.failed && !rec.rolledBack) {
        rec.rollback();
        this.ops.delete(opId);
        n++;
      }
    return n;
  }
  /** Replaces a temporary node id with the id the server assigned. */
  private remapId(from: string, to: string): void {
    const node = this.node(from);
    if (!node || from === to) return;
    const model = this.grid.model;
    const idField = this.grid.idField ?? 'id';
    const s = nodeState(node);
    model.nodes.delete(from);
    s.id = to;
    model.nodes.set(to, node);
    if (model.expanded.delete(from)) model.expanded.add(to);
    if (node.row && typeof node.row === 'object') write(node.row, idField, to);
    const parentField = this.grid.parentIdField ?? 'parentId';
    if ((this.grid.dataMode ?? 'nested') === 'flat')
      for (const c of s.children) write(c.row, parentField, to);
    if (this.added.delete(from)) this.added.add(to);
    this.idMap.set(from, to);
    model.rev++;
    this.grid.requestUpdate();
  }

  // ------------------------------------------------------------ structure

  private idField(): string {
    return this.grid.idField ?? 'id';
  }
  private makeData(
    parent: TreeNode | undefined,
    data?: Record<string, unknown>,
  ) {
    const base = this.g.newNodeFactory
      ? this.g.newNodeFactory(parent)
      : {
          [this.idField()]: `new-${++this.counter}-${this.grid.model.nodes.size}`,
        };
    const row: Record<string, unknown> = { ...base, ...(data ?? {}) };
    if (row[this.idField()] === undefined)
      row[this.idField()] =
        `new-${++this.counter}-${this.grid.model.nodes.size}`;
    if ((this.grid.dataMode ?? 'nested') === 'flat')
      row[this.grid.parentIdField ?? 'parentId'] = parent?.id ?? null;
    return row;
  }
  /** Inserts a row under `parentId` at `index`; returns the new id. */
  insertRow(
    row: Record<string, unknown>,
    parentId: string | null,
    index: number | undefined,
  ): string | undefined {
    const tx = this.grid.applyTransaction({
      add: [row],
      parentId,
      ...(index !== undefined ? { addIndex: index } : {}),
    });
    return tx.added[0]?.id;
  }
  private siblings(parentId: string | null): TreeNode[] {
    return parentId === null
      ? [...this.grid.getRootNodes()]
      : [...nodeState(this.node(parentId)!).children];
  }
  addNode(
    parent: TreeNode | undefined,
    index: number | undefined,
    data: Record<string, unknown> | undefined,
    action: 'addChild' | 'addSibling',
  ): TreeNode | undefined {
    const row = this.makeData(parent, data);
    const detail = {
      parentId: parent?.id ?? null,
      index,
      data: row,
      action,
    };
    if (!this.fire('before-node-add', detail, true)) return undefined;
    const pid = parent?.id ?? null;
    const id = this.insertRow(detail.data, pid, index);
    if (id === undefined) return undefined;
    const node = this.node(id)!;
    this.added.add(id);
    const at = this.siblings(pid).findIndex((n) => n.id === id);
    const snap = detail.data;
    this.push({
      undo: () => {
        this.grid.applyTransaction({ remove: [id] });
        this.added.delete(id);
        this.notifyDirty();
      },
      redo: () => {
        this.grid.applyTransaction({
          add: [snap],
          parentId: pid,
          addIndex: at,
        });
        this.added.add(id);
        this.notifyDirty();
      },
    });
    this.persist(
      'add',
      id,
      undefined,
      () => {
        this.grid.applyTransaction({ remove: [this.idMap.get(id) ?? id] });
        this.added.delete(id);
        this.notifyDirty();
      },
      () => {
        this.grid.applyTransaction({
          add: [snap],
          parentId: pid,
          addIndex: at,
        });
        this.added.add(id);
        this.notifyDirty();
      },
      snap,
    );
    this.notifyDirty();
    this.fire('node-add', {
      id,
      parentId: pid,
      index: at,
      data: snap,
      path: this.pathOf(id),
    });
    if (
      parent &&
      this.g.autoExpandOnAdd !== false &&
      !this.grid.isExpanded(parent.id)
    )
      void this.grid.toggleRow(parent.id);
    if (this.g.editOnAdd) void this.editNew(id);
    return node;
  }
  private async editNew(id: string): Promise<void> {
    await this.grid.updateComplete;
    const col = this.firstEditable(id);
    if (col) this.ui?.startCell(id, col);
  }
  ui: { startCell(id: string, col: string): boolean } | undefined;
  firstEditable(id: string): string | undefined {
    return this.grid.colsUi.cols
      .leaves()
      .map((l) => l.id)
      .find((c) => this.editable(id, c));
  }
  addChild(
    parentId: string,
    data?: Record<string, unknown>,
  ): TreeNode | undefined {
    const parent = this.node(parentId);
    if (!parent) return undefined;
    if (
      this.nodeReadOnly(parent) ||
      (this.g.canAddChild && !this.g.canAddChild(parent))
    ) {
      this.denied('addChild', parentId, 'canAddChild');
      return undefined;
    }
    const count = nodeState(parent).children.length;
    const first = this.g.childInsertPosition === 'first';
    return this.addNode(parent, first ? 0 : count, data, 'addChild');
  }
  addSibling(
    refId: string,
    position: 'before' | 'after' = 'after',
    data?: Record<string, unknown>,
  ): TreeNode | undefined {
    const ref = this.node(refId);
    if (!ref) return undefined;
    if (!ref.parent && this.g.allowRootInsert === false) {
      this.denied('addSibling', refId, 'allowRootInsert');
      return undefined;
    }
    if (this.g.canAddSibling && !this.g.canAddSibling(ref)) {
      this.denied('addSibling', refId, 'canAddSibling');
      return undefined;
    }
    const list = this.siblings(ref.parent?.id ?? null);
    const at = list.findIndex((n) => n.id === refId);
    return this.addNode(
      ref.parent,
      position === 'before' ? at : at + 1,
      data,
      'addSibling',
    );
  }
  subtreeIds(id: string): string[] {
    const out: string[] = [];
    this.grid.walkSubtree(id, (n) => {
      out.push(n.id);
    });
    return out;
  }
  /** Ids to delete with nodes under another listed node removed. */
  dedupe(ids: readonly string[]): string[] {
    const set = new Set(ids);
    return ids.filter((id) => {
      for (let n = this.node(id)?.parent; n; n = n.parent)
        if (set.has(n.id)) return false;
      return this.node(id) !== undefined;
    });
  }
  deleteNode(id: string): boolean | Promise<boolean> {
    return this.deleteNodes([id]);
  }
  deleteNodes(ids: readonly string[]): boolean | Promise<boolean> {
    const roots = this.dedupe(ids);
    if (roots.length === 0) return false;
    const blocked: string[] = [];
    for (const r of roots) blocked.push(...this.canDeleteSubtree(r).blocking);
    if (blocked.length) {
      this.fire('permission-denied', {
        action: 'delete',
        id: roots[0],
        reason: 'canDelete',
        blocking: blocked,
      });
      return false;
    }
    const all = roots.flatMap((r) => this.subtreeIds(r));
    const message = `Delete ${all.length} ${all.length === 1 ? 'item' : 'items'}?`;
    const go = (): boolean => this.performDelete(roots, all);
    const c = this.g.confirmDelete;
    if (typeof c === 'function') {
      const r = c(message, all);
      return r instanceof Promise
        ? r.then((ok) => (ok ? go() : false))
        : r
          ? go()
          : false;
    }
    if (c === true) {
      const ok = typeof confirm === 'function' ? confirm(message) : true;
      return ok ? go() : false;
    }
    return go();
  }
  confirmMessage(ids: readonly string[]): string {
    const n = this.dedupe(ids).flatMap((r) => this.subtreeIds(r)).length;
    return `Delete ${n} ${n === 1 ? 'item' : 'items'}?`;
  }
  private performDelete(roots: string[], all: string[]): boolean {
    const detail = { ids: all, roots, count: all.length };
    if (!this.fire('before-node-delete', detail, true)) return false;
    const rows = this.grid.getRows();
    const first = rows.findIndex((r) => r.key === roots[0]);
    const focusId = this.focusAfterDelete(roots[0]!, rows, first, new Set(all));
    this.beginTransaction();
    const snaps = roots.map((r) => this.removeOne(r));
    this.endTransaction();
    this.notifyDirty();
    const reported = this.g.deleteReporting === 'root' ? roots : all;
    this.fire('node-delete', { ids: reported, roots, count: all.length });
    if (focusId) void this.focusRow(focusId);
    void snaps;
    return true;
  }
  private focusAfterDelete(
    id: string,
    rows: TreeRow[],
    at: number,
    gone: Set<string>,
  ): string | undefined {
    const t = this.g.deleteFocusTarget ?? 'next';
    if (t === 'parent') return this.node(id)?.parent?.id;
    const order =
      t === 'previous' ? rows.slice(0, at).reverse() : rows.slice(at + 1);
    const hit = order.find((r) => !gone.has(r.key) && r.kind === 'node');
    return hit?.key ?? this.node(id)?.parent?.id;
  }
  private async focusRow(id: string): Promise<void> {
    await this.grid.updateComplete;
    this.grid.shadowRoot
      ?.querySelector<HTMLElement>(`.row[data-key="${CSS.escape(id)}"]`)
      ?.focus();
  }
  /** Removes one subtree and records it for undo and the change set. */
  private removeOne(id: string): { id: string } {
    const node = this.node(id)!;
    const pid = node.parent?.id ?? null;
    const list = this.siblings(pid);
    const at = list.findIndex((n) => n.id === id);
    const members: {
      row: unknown;
      id: string;
      pid: string | null;
      at: number;
    }[] = [];
    const walk = (n: TreeNode, parent: string | null, index: number): void => {
      members.push({ row: n.row, id: n.id, pid: parent, at: index });
      nodeState(n).children.forEach((c, i) => walk(c, n.id, i));
    };
    walk(node, pid, at);
    const addedHere = members
      .filter((m) => this.added.has(m.id))
      .map((m) => m.id);
    const droppedChanges = [...this.changes].filter(([, c]) =>
      members.some((m) => m.id === c.id),
    );
    this.grid.applyTransaction({ remove: [id] });
    for (const a of addedHere) this.added.delete(a);
    for (const [k] of droppedChanges) this.changes.delete(k);
    const record = addedHere.includes(id) ? undefined : { id, parentId: pid };
    const savedDel = this.deleted.length;
    if (record) this.deleted.push(record);
    const restore = (): void => {
      const [top, ...rest] = members;
      if (!top) return;
      this.restoreRow(top.row, top.pid, top.at);
      for (const m of rest) this.restoreRow(m.row, m.pid, m.at, true);
      for (const a of addedHere) this.added.add(a);
      for (const [k, c] of droppedChanges) this.changes.set(k, c);
      if (record) this.deleted = this.deleted.filter((d) => d !== record);
      this.notifyDirty();
    };
    const redo = (): void => {
      this.grid.applyTransaction({ remove: [id] });
      for (const a of addedHere) this.added.delete(a);
      for (const [k] of droppedChanges) this.changes.delete(k);
      if (record) this.deleted.push(record);
      this.notifyDirty();
    };
    void savedDel;
    this.push({ undo: restore, redo });
    this.persist('delete', id, undefined, restore, redo);
    return { id };
  }
  private restoreRow(
    row: unknown,
    pid: string | null,
    at: number,
    child = false,
  ): void {
    // A nested child may already be present because its parent row still
    // lists it; only add what is missing.
    const raw = treeRead(row, this.idField());
    const idOf = raw === undefined || raw === null ? '' : treeStr(raw);
    if (child && idOf && this.node(idOf)) return;
    this.grid.applyTransaction({
      add: [row],
      parentId: pid,
      addIndex: at,
    });
  }

  // ---------------------------------------------------------------- value
  displayLocale(def: TreeColumnDef): string | undefined {
    return (def as { editorParams?: { locale?: string } }).editorParams?.locale;
  }
  format(def: TreeColumnDef, value: unknown): string {
    const loc = this.displayLocale(def);
    if (loc && typeof value === 'number') return value.toLocaleString(loc);
    if (loc && value instanceof Date) return value.toLocaleDateString(loc);
    if (loc && typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
      const d = new Date(`${value.slice(0, 10)}T00:00:00Z`);
      if (!Number.isNaN(d.getTime()))
        return d.toLocaleDateString(loc, { timeZone: 'UTC' });
    }
    return value === undefined || value === null ? '' : treeStr(value);
  }
}
