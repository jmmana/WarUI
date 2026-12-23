import type { PropertyDeclarations } from 'lit';
import { type TreeRow, type TreeNode, nodeState, treeRead, treeStr } from './tree-model.js';
import { TreeEditingAdd } from './tree-editing-add.js';


/** Editing, validation, dirty tracking, history and structure of the tree grid. */
export class TreeEditing extends TreeEditingAdd {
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
}

export type { TreeEditMode, TreeEditorType, TreeEditorContext, TreeEditPath, TreeValidationIssue, TreeValidatorContext, TreeValidatorResult, TreeValidator, TreeAsyncValidator, TreeStructureValidator, TreeChange, TreeChangeSet, TreeUndoRedoOptions, TreeClipboardOptions, TreeEditingProps, TreeSaveOperation } from './tree-editing-types.js';

export { treeFieldOf, ck } from './tree-editing-support.js';
