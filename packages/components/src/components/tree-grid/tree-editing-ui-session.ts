import { ck } from './tree-editing.js';
import { TreeEditingUiDisplay } from './tree-editing-ui-display.js';

/** Starting and cancelling cell and row edits. */
export abstract class TreeEditingUiSession extends TreeEditingUiDisplay {
  // ------------------------------------------------------- start / stop

  startCell(id: string, col: string, initial?: string): boolean {
    const ed = this.ed;
    if (ed.mode === 'none') return false;
    if (ed.mode === 'row') return this.startRow(id);
    const leaf = ed.leaf(col);
    const node = ed.node(id);
    if (!leaf || !node) return false;
    if (!ed.editable(id, col)) {
      if ((leaf.def as { editable?: boolean }).editable === true)
        ed.fire('permission-denied', {
          action: 'edit',
          id,
          field: ed.fieldOf(col),
          reason: 'isCellEditable',
        });
      return false;
    }
    if (ed.cell && ed.cell.id === id && ed.cell.col === col) return true;
    if (ed.cell) {
      const done = this.commitCell();
      if (done === false) return false;
    }
    const old = ed.valueAt(id, col);
    const detail = { ...this.base(id, col), oldValue: old, newValue: old };
    if (!ed.fire('before-edit-start', detail, true)) return false;
    if (this.grid.apiState.guard('editStart', detail, id) !== true)
      return false;
    this.returnFocus = undefined;
    ed.cell = { id, col };
    ed.drafts.set(ck(id, col), initial !== undefined ? initial : old);
    this.focusEditor = ck(id, col);
    ed.fire('cell-edit-start', detail);
    ed.fire('edit-start', detail);
    ed.bump();
    return true;
  }

  stopCell(): boolean | Promise<boolean> {
    return this.commitCell();
  }

  startRow(id: string): boolean {
    const ed = this.ed;
    const node = ed.node(id);
    if (!node || ed.mode === 'none') return false;
    if (ed.rows.has(id)) return true;
    const cols = this.grid.colsUi.cols
      .leaves()
      .map((l) => l.id)
      .filter((c) => ed.editable(id, c));
    if (cols.length === 0) return false;
    if (this.g.allowMultipleRowEdits !== true)
      for (const other of [...ed.rows.keys()]) void this.commitRow(other);
    const detail = { ...this.base(id) };
    if (!ed.fire('before-edit-start', detail, true)) return false;
    const map = new Map<string, unknown>();
    for (const c of cols) {
      const v = ed.valueAt(id, c);
      map.set(c, v);
      ed.drafts.set(ck(id, c), v);
    }
    this.returnFocus = undefined;
    ed.rows.set(id, map);
    this.focusEditor = ck(id, cols[0]!);
    ed.fire('row-edit-start', {
      ...detail,
      fields: cols.map((c) => ed.fieldOf(c)),
    });
    ed.fire('edit-start', detail);
    ed.bump();
    return true;
  }

  protected close(id: string): void {
    const ed = this.ed;
    const cols: string[] = [];
    if (ed.cell?.id === id) {
      cols.push(ed.cell.col);
      ed.cell = undefined;
    }
    const row = ed.rows.get(id);
    if (row) {
      cols.push(...row.keys());
      ed.rows.delete(id);
    }
    for (const c of cols) {
      ed.drafts.delete(ck(id, c));
      ed.issues.delete(ck(id, c));
    }
    ed.bump();
  }

  cancelCell(): boolean {
    const ed = this.ed;
    const cell = ed.cell;
    if (!cell) return false;
    const old = ed.valueAt(cell.id, cell.col);
    const detail = {
      ...this.base(cell.id, cell.col),
      oldValue: old,
      newValue: old,
    };
    this.close(cell.id);
    this.refocus(cell.id, cell.col);
    ed.fire('cell-edit-cancel', detail);
    ed.fire('edit-cancel', detail);
    return true;
  }

  cancelRow(id: string): boolean {
    const ed = this.ed;
    const row = ed.rows.get(id);
    if (!row) return false;
    const values: Record<string, unknown> = {};
    for (const [c, v] of row) values[ed.fieldOf(c)] = v;
    const first = [...row.keys()][0]!;
    this.close(id);
    this.refocus(id, first);
    const detail = { ...this.base(id), values };
    ed.fire('row-edit-cancel', detail);
    ed.fire('edit-cancel', detail);
    return true;
  }

  afterUpdate(): void {
    const root = this.grid.shadowRoot;
    if (!root) return;
    const ed = this.ed;
    // Edits whose row left the grid (removed or inside a collapsed branch).
    const visible = new Set(this.grid.getRows().map((r) => r.key));
    if (ed.cell && !visible.has(ed.cell.id)) this.cancelCell();
    for (const id of [...ed.rows.keys()])
      if (!visible.has(id)) this.cancelRow(id);
    if (this.focusEditor) {
      const el = this.editorEl(this.focusEditor);
      if (el) {
        this.focusEditor = undefined;
        el.focus();
        if (el instanceof HTMLInputElement && el.type === 'text') {
          const n = el.value.length;
          try {
            el.setSelectionRange(n, n);
          } catch {
            /* not selectable */
          }
        }
      }
    }
    if (this.returnFocus && !this.focusEditor) {
      const { id, col } = this.returnFocus;
      this.returnFocus = undefined;
      this.cellEl(id, col)?.focus();
    }
  }
}
