import { INPUT } from './tree-editing-ui-types.js';
import { ck } from './tree-editing.js';
import { TreeEditingUiCommit } from './tree-editing-ui-commit.js';

/** Pointer, focus and input events of the editors. */
export abstract class TreeEditingUiEvents extends TreeEditingUiCommit {
  onDblClick(event: MouseEvent): boolean {
    if (this.ed.mode === 'none' || !this.triggers().includes('dblclick'))
      return false;
    const t = event.target as HTMLElement;
    if (t.closest(INPUT + ',[data-toggle]')) return false;
    const hit = this.cellOf(event);
    if (!hit) return false;
    if (this.ed.mode === 'row') return this.startRow(hit.id);
    return this.startCell(hit.id, hit.col);
  }

  onClick(event: MouseEvent): boolean {
    const t = event.target as HTMLElement;
    const hit = this.cellOf(event);
    const action = t.closest<HTMLElement>('[data-row-action]');
    if (action && hit) {
      if (action.dataset['rowAction'] === 'save') void this.commitRow(hit.id);
      else this.cancelRow(hit.id);
      return true;
    }
    const link = t.closest<HTMLElement>('[data-issue-link]');
    if (link) {
      void this.reveal(link.dataset['issueLink']!);
      return true;
    }
    const batch = t.closest<HTMLElement>('[data-batch]');
    if (batch) {
      if (batch.dataset['batch'] === 'save') this.saveBatch();
      else this.discardBatch();
      return true;
    }
    if (!hit || t.closest(INPUT + ',[data-toggle]')) return false;
    if (
      t.closest('[data-checkbox-editor]') &&
      this.ed.editable(hit.id, hit.col)
    ) {
      if (this.params(this.ed.leaf(hit.col)!.def).toggleOnClick !== false)
        this.toggleCheckbox(hit.id, hit.col);
      return true;
    }
    if (this.ed.mode !== 'none' && this.triggers().includes('click'))
      return this.ed.mode === 'row'
        ? this.startRow(hit.id)
        : this.startCell(hit.id, hit.col);
    return false;
  }

  async reveal(id: string): Promise<void> {
    await this.grid.revealRow(id, { focus: true });
  }

  toggleCheckbox(id: string, col: string): boolean {
    const ed = this.ed;
    if (!ed.editable(id, col)) return false;
    const old = ed.valueAt(id, col);
    const value = !old;
    const detail = {
      ...this.base(id, col),
      oldValue: old,
      newValue: value as unknown,
      setValue(v: unknown) {
        detail.newValue = v;
      },
    };
    if (!ed.fire('before-edit-start', { ...this.base(id, col) }, true))
      return false;
    if (!ed.fire('before-edit-commit', detail, true)) return false;
    const issue = ed.validateValue(id, col, detail.newValue);
    if (issue instanceof Promise || ed.blocking(issue)) return false;
    ed.writeCell(id, col, detail.newValue);
    ed.fire('cell-edit-commit', detail);
    ed.fire('edit-commit', detail);
    return true;
  }


  onFocusOut(event: FocusEvent): void {
    const ed = this.ed;
    const hit = this.cellOf(event);
    if (!hit || !this.anyEditing) return;
    const to = event.relatedTarget as HTMLElement | null;
    if (ed.cell && ed.cell.id === hit.id && ed.cell.col === hit.col) {
      if (to && hit.cell.contains(to)) return;
      if (this.g.commitOnBlur === false) return;
      void this.commitCell();
      return;
    }
    const row = ed.rows.get(hit.id);
    if (row) {
      const rowEl = hit.cell.closest('.row');
      if (to && rowEl?.contains(to)) return;
      if (this.g.commitOnRowBlur === false) {
        this.focusEditor = ck(hit.id, hit.col);
        ed.bump();
        return;
      }
      void this.commitRow(hit.id);
    }
  }


  onInput(id: string, col: string, event: Event): void {
    const el = event.target as HTMLInputElement;
    const raw = el.value;
    const ed = this.ed;
    const key = ck(id, col);
    const old = ed.drafts.get(key);
    ed.drafts.set(key, raw);
    ed.fire('value-change', {
      ...this.base(id, col),
      oldValue: old,
      newValue: raw,
    });
    if (this.g.validationMode === 'input') {
      const parsed = this.parse(id, col, raw);
      if ('error' in parsed) this.reject(id, col, parsed.error, raw);
      else {
        const wait = this.g.asyncValidationDebounce ?? 0;
        const run = (): void => {
          void ed.validateValue(id, col, parsed.value);
        };
        const sync = ed.validateSync(id, col, parsed.value);
        if (sync || wait === 0 || !ed.hasAsync(col)) run();
        else {
          clearTimeout(this.debounce.get(key));
          this.debounce.set(key, setTimeout(run, 0));
        }
      }
      ed.bump();
    }
  }


  // ------------------------------------------------------------ keyboard

  protected nextEditable(
    id: string,
    col: string,
    dir: 1 | -1,
  ): { id: string; col: string } | undefined {
    const ed = this.ed;
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    const cols = this.grid.colsUi.cols.leaves().map((l) => l.id);
    let r = rows.findIndex((x) => x.key === id);
    let c = cols.indexOf(col);
    if (r < 0 || c < 0) return undefined;
    const wrap = this.g.wrapTab !== false;
    for (;;) {
      c += dir;
      if (c >= cols.length || c < 0) {
        if (!wrap) return undefined;
        r += dir;
        c = dir === 1 ? 0 : cols.length - 1;
        if (r >= rows.length || r < 0) return undefined;
      }
      const target = { id: rows[r]!.key, col: cols[c]! };
      if (ed.editable(target.id, target.col)) return target;
      if (this.g.skipReadOnlyOnTab === false) return target;
    }
  }

  /** Moves to the next editable cell after a commit. */
  protected move(id: string, col: string, dir: 1 | -1): void {
    const to = this.nextEditable(id, col, dir);
    if (!to) {
      this.refocus(id, col);
      return;
    }
    this.announce(to.id, to.col);
    if (this.ed.editable(to.id, to.col)) this.startCell(to.id, to.col);
    else this.refocus(to.id, to.col);
  }
}
