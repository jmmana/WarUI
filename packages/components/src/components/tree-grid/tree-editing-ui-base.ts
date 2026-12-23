import type { WarTreeGrid } from './war-tree-grid.js';
import { type TreeEditing, ck, type TreeEditorType } from './tree-editing.js';
import type { TreeColumnDef } from './tree-columns.js';
import { type Params, INPUT } from './tree-editing-ui-types.js';
import { treeStr, type TreeNode, nodeState } from './tree-model.js';

/** State, lookups and focus helpers of the editing UI. */
export abstract class TreeEditingUiBase {
  abstract startCell(id: string, col: string, initial?: string): boolean;
  abstract commitCell(): boolean | Promise<boolean>;
  abstract commitRow(id: string): boolean | Promise<boolean>;
  focusEditor: string | undefined;

  returnFocus: { id: string; col: string } | undefined;

  protected debounce = new Map<string, ReturnType<typeof setTimeout>>();


  constructor(
    protected readonly grid: WarTreeGrid,
    protected readonly ed: TreeEditing,
  ) {
    ed.ui = this;
  }


  protected get g() {
    return this.ed.g;
  }

  protected params(def: TreeColumnDef): Params {
    return (def as { editorParams?: Params }).editorParams ?? {};
  }

  protected base(id: string, col?: string) {
    return {
      id,
      path: this.ed.pathOf(id),
      ...(col !== undefined ? { field: this.ed.fieldOf(col) } : {}),
      mode: this.ed.mode,
    };
  }

  protected label(id: string): string {
    const node = this.ed.node(id);
    if (!node) return id;
    const t = this.grid.treeField;
    const leaf = this.ed.leaf(t);
    return leaf
      ? treeStr(this.ed.valueAt(id, t) ?? id)
      : treeStr(this.ed.valueAt(id, t));
  }

  protected header(col: string): string {
    const l = this.ed.leaf(col);
    return l?.def.header ?? col;
  }


  // ----------------------------------------------------------- state

  isEditing(id: string, col: string): boolean {
    const ed = this.ed;
    if (ed.cell && ed.cell.id === id && ed.cell.col === col) return true;
    const row = ed.rows.get(id);
    return !!row && row.has(col);
  }

  get anyEditing(): boolean {
    return !!this.ed.cell || this.ed.rows.size > 0;
  }

  draft(id: string, col: string): unknown {
    const k = ck(id, col);
    return this.ed.drafts.has(k)
      ? this.ed.drafts.get(k)
      : this.ed.valueAt(id, col);
  }


  protected refocus(id: string, col: string): void {
    this.returnFocus = { id, col };
  }

  protected editorEl(key: string): HTMLElement | undefined {
    const [id, col] = key.split('\u0000') as [string, string];
    return this.cellEl(id, col)?.querySelector<HTMLElement>(INPUT) ?? undefined;
  }

  cellEl(id: string, col: string): HTMLElement | undefined {
    const root = this.grid.shadowRoot;
    if (!root) return undefined;
    for (const row of root.querySelectorAll<HTMLElement>('.row[data-key]'))
      if (row.dataset['key'] === id)
        for (const c of row.querySelectorAll<HTMLElement>('.cell[data-field]'))
          if (c.dataset['field'] === col) return c;
    return undefined;
  }

  focusCell(id: string, col: string): boolean {
    const cell = this.cellEl(id, col);
    if (!cell) return false;
    cell.focus();
    return true;
  }


  // -------------------------------------------------------------- commit

  protected editorKind(col: string): TreeEditorType {
    const l = this.ed.leaf(col);
    return (l && this.ed.editorOf(l.def)) ?? 'text';
  }


  // ------------------------------------------------------------ handlers

  protected cellOf(
    event: Event,
  ): { id: string; col: string; cell: HTMLElement } | undefined {
    const t = event.target as HTMLElement | null;
    const cell = t?.closest?.<HTMLElement>('.cell[data-field]');
    const row = t?.closest?.<HTMLElement>('.row[data-key]');
    if (!cell || !row) return undefined;
    return { id: row.dataset['key']!, col: cell.dataset['field']!, cell };
  }

  protected triggers(): readonly string[] {
    return this.g.editTriggers ?? ['dblclick', 'enter', 'f2'];
  }

  /** Marks the node of an expanded row; helper for display of children. */
  childCount(node: TreeNode): number {
    return nodeState(node).children.length;
  }
}
