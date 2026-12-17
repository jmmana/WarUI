import { INPUT } from './tree-editing-ui-types.js';
import { TreeEditingUiEvents } from './tree-editing-ui-events.js';

/** Keyboard handling of cells, rows and editors. */
export abstract class TreeEditingUiKeys extends TreeEditingUiEvents {
  /** Handles an edit key. Returns true when the event was consumed. */
  onKeydown(event: KeyboardEvent): boolean {
    const ed = this.ed;
    if (event.isComposing || event.key === 'Process') return false;
    const t = event.target as HTMLElement;
    const hit = this.cellOf(event);
    if (!hit) return false;
    const inEditor = !!t.closest(INPUT) || !!t.closest('[data-custom-editor]');
    const mod = event.ctrlKey || event.metaKey;
    if (inEditor && this.isEditing(hit.id, hit.col))
      return this.editorKey(event, hit);
    if (t.closest(INPUT)) return false;
    if (ed.mode === 'none') {
      return this.historyKey(event, mod);
    }
    const onCell = t === hit.cell;
    const onRow = t === t.closest('.row');
    if (!onCell && !onRow) return false;
    const col = onCell ? hit.col : this.grid.treeField;
    if (event.key === 'Escape') return false;
    if (mod && event.key.toLowerCase() === 's' && ed.mode === 'batch')
      return this.saveBatchByKey(event);
    if (this.historyKey(event, mod)) return true;
    if (
      event.key === ' ' &&
      onCell &&
      ed.editorOf(ed.leaf(col)?.def ?? {}) === 'checkbox'
    )
      return this.toggleByKey(event, hit, col);
    if (ed.mode === 'row') {
      if (event.key === 'Enter' || event.key === 'F2') {
        event.preventDefault();
        return this.startRow(hit.id);
      }
    }
    if (this.isOpenTrigger(event)) return this.openByTrigger(event, hit, col);
    if (
      this.g.startEditOnType &&
      !mod &&
      !event.altKey &&
      event.key.length === 1 &&
      event.key !== ' '
    ) {
      if (this.startCell(hit.id, col, event.key)) {
        event.preventDefault();
        return true;
      }
    }
    return false;
  }


  /** Saves the batch with the save shortcut. */
  protected saveBatchByKey(event: KeyboardEvent): boolean {
    event.preventDefault();
    this.saveBatch();
    return true;
  }


  /** Toggles a checkbox cell with the space key when it is editable. */
  protected toggleByKey(
    event: KeyboardEvent,
    hit: { id: string; col: string; cell: HTMLElement },
    col: string,
  ): boolean {
    const ed = this.ed;
    if (ed.editable(hit.id, col)) {
      event.preventDefault();
      this.toggleCheckbox(hit.id, col);
      return true;
    }
    return false;
  }


  /** Tells whether the key is one of the configured edit triggers. */
  protected isOpenTrigger(event: KeyboardEvent): boolean {
    const tr = this.triggers();
    return (
      (event.key === 'F2' && tr.includes('f2')) ||
      (event.key === 'Enter' && !event.shiftKey && tr.includes('enter'))
    );
  }


  /** Starts editing a cell when the key is an edit trigger. */
  protected openByTrigger(
    event: KeyboardEvent,
    hit: { id: string; col: string; cell: HTMLElement },
    col: string,
  ): boolean {
    if (this.startCell(hit.id, col)) {
      event.preventDefault();
      return true;
    }
    return false;
  }

  protected historyKey(event: KeyboardEvent, mod: boolean): boolean {
    if (!mod) return false;
    const k = event.key.toLowerCase();
    if (k === 'z' && !event.shiftKey) {
      event.preventDefault();
      this.ed.undo();
      return true;
    }
    if (k === 'y' || (k === 'z' && event.shiftKey)) {
      event.preventDefault();
      this.ed.redo();
      return true;
    }
    return false;
  }

  protected editorKey(
    event: KeyboardEvent,
    hit: { id: string; col: string },
  ): boolean {
    const ed = this.ed;
    const rowMode = ed.rows.has(hit.id);
    const t = event.target as HTMLElement;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (rowMode) this.cancelRow(hit.id);
      else this.cancelCell();
      return true;
    }
    if (event.key === 'Enter') {
      if (t instanceof HTMLTextAreaElement) return false;
      event.preventDefault();
      if (rowMode) {
        if (event.ctrlKey || event.metaKey || ed.rows.size)
          this.afterCommit(this.commitRow(hit.id), () => undefined);
        return true;
      }
      const nav = this.g.enterNavigation ?? 'down';
      const res = this.commitCell();
      this.afterCommit(res, () => this.afterEnter(hit.id, hit.col, nav));
      return true;
    }
    if (event.key === 'Tab' && this.g.tabNavigation !== false) {
      if (rowMode) return false;
      event.preventDefault();
      const dir = event.shiftKey ? -1 : 1;
      const res = this.commitCell();
      this.afterCommit(res, () => this.move(hit.id, hit.col, dir));
      return true;
    }
    if (event.key === ' ' && t.closest('[data-checkbox-editor]')) return false;
    if (this.historyKey(event, false)) return true;
    return false;
  }

  protected afterEnter(
    id: string,
    col: string,
    nav: 'down' | 'right' | 'stay',
  ): void {
    if (nav === 'stay') {
      this.refocus(id, col);
      return;
    }
    if (nav === 'right') {
      const cols = this.grid.colsUi.cols.leaves().map((l) => l.id);
      const next = cols[cols.indexOf(col) + 1];
      this.refocus(id, next ?? col);
      if (next) this.announce(id, next);
      return;
    }
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    const at = rows.findIndex((r) => r.key === id);
    const next = rows[at + 1];
    if (next) {
      this.refocus(next.key, col);
      this.announce(next.key, col);
    } else this.refocus(id, col);
  }
}
