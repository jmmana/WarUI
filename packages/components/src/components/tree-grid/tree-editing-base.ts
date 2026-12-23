import type { Entry, TreeChange, TreeEditingProps, TreeEditMode, TreeEditorType, TreeSaveOperation, TreeValidationIssue } from './tree-editing-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { PropertyValues } from 'lit';
import { ck, treeFieldOf, write } from './tree-editing-support.js';
import { nodeState, type TreeNode, treeRead, treeStr } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';

/** State, node lookups and editability rules of the editing controller. */
export abstract class TreeEditingBase {
  protected abstract persist(
    type: TreeSaveOperation['type'],
    id: string,
    changes: TreeChange[] | undefined,
    rollback: () => void,
    reapply: () => void,
    data?: unknown,
  ): void;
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

  protected history: Entry[] = [];

  protected cursor = 0;

  protected tx: Entry[][] = [];

  protected lastDirty = false;

  protected counter = 0;

  protected tokens = new Map<string, { n: number; abort: AbortController }>();

  protected ops = new Map<
    number,
    {
      op: TreeSaveOperation;
      rollback: () => void;
      reapply: () => void;
      failed: boolean;
      rolledBack: boolean;
    }
  >();

  protected opSeq = 0;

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

  protected denied(action: string, id: string, reason: string): false {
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


  // ------------------------------------------------------------ structure

  protected idField(): string {
    return this.grid.idField ?? 'id';
  }

  protected siblings(parentId: string | null): TreeNode[] {
    return parentId === null
      ? [...this.grid.getRootNodes()]
      : [...nodeState(this.node(parentId)!).children];
  }

  ui: { startCell(id: string, col: string): boolean } | undefined;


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
