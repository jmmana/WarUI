import type { TreeCellRef, TreeCellRange } from './tree-selection-types.js';
import { TreeSelectionRows } from './tree-selection-rows.js';

/** Cell and range selection by pointer and keyboard. */
export abstract class TreeSelectionCells extends TreeSelectionRows {
  protected cellEmit(): void {
    this.fire('cell-selection-changed', { cells: this.getSelectedCells() });
    this.grid.requestUpdate();
  }



  selectCell(
    rowKey: string,
    columnId: string,
    options: { toggle?: boolean; extend?: boolean } = {},
  ): void {
    if (!this.grid.model.getNode(rowKey)) return;
    const multi = this.g.cellSelectionMode === 'multiple';
    const had = this.cells.get(rowKey)?.has(columnId) ?? false;
    if (!multi || !options.toggle) this.cells.clear();
    if (options.toggle && multi && had)
      this.cells.get(rowKey)?.delete(columnId);
    else {
      const set = this.cells.get(rowKey) ?? new Set<string>();
      set.add(columnId);
      this.cells.set(rowKey, set);
    }
    this.cellEmit();
  }



  getSelectedCells(): TreeCellRef[] {
    const leaves = new Set(this.leafIds());
    const out: TreeCellRef[] = [];
    for (const [rowKey, set] of this.cells)
      if (this.grid.model.getNode(rowKey))
        for (const columnId of set)
          if (leaves.has(columnId)) out.push({ rowKey, columnId });
    return out;
  }



  addRange(range: TreeCellRange): void {
    if (!this.g.multiRange) this.ranges = [];
    this.ranges.push({ start: { ...range.start }, end: { ...range.end } });
    this.fire('range-selection-changed', { ranges: this.getSelectedRanges() });
    this.grid.requestUpdate();
  }



  clearRanges(): void {
    this.ranges = [];
    this.fire('range-selection-changed', { ranges: [] });
    this.grid.requestUpdate();
  }



  getSelectedRanges(): TreeCellRange[] {
    return this.ranges.map((r) => ({
      start: { ...r.start },
      end: { ...r.end },
    }));
  }



  /** Whether a cell lies inside a range, by visible order. */
  inRange(rowKey: string, columnId: string): boolean {
    if (!this.ranges.length) return false;
    const rows = this.rowsList().map((r) => r.key);
    const cols = this.leafIds();
    const r = rows.indexOf(rowKey);
    const c = cols.indexOf(columnId);
    return this.ranges.some((g) => {
      const r0 = rows.indexOf(g.start.rowKey);
      const r1 = rows.indexOf(g.end.rowKey);
      const c0 = cols.indexOf(g.start.columnId);
      const c1 = cols.indexOf(g.end.columnId);
      return (
        r >= Math.min(r0, r1) &&
        r <= Math.max(r0, r1) &&
        c >= Math.min(c0, c1) &&
        c <= Math.max(c0, c1)
      );
    });
  }



  cellSelected(rowKey: string, columnId: string): boolean {
    return this.unit === 'range'
      ? this.inRange(rowKey, columnId)
      : (this.cells.get(rowKey)?.has(columnId) ?? false);
  }




  onCellClick(event: MouseEvent, rowKey: string, columnId: string): void {
    if (this.unit === 'cell')
      this.selectCell(rowKey, columnId, { toggle: this.modKey(event) });
    else if (this.unit === 'range') {
      const anchor = this.ranges.at(-1)?.start;
      if (event.shiftKey && anchor) {
        this.ranges[this.ranges.length - 1] = {
          start: anchor,
          end: { rowKey, columnId },
        };
        this.fire('range-selection-changed', {
          ranges: this.getSelectedRanges(),
        });
        this.grid.requestUpdate();
      } else if (!this.dragging)
        this.addRange({
          start: { rowKey, columnId },
          end: { rowKey, columnId },
        });
    }
  }



  onCellDown(event: MouseEvent, rowKey: string, columnId: string): void {
    if (this.unit !== 'range' || event.shiftKey || event.button !== 0) return;
    this.dragging = { rowKey, columnId };
    if (!(this.modKey(event) && this.g.multiRange)) this.ranges = [];
    this.ranges.push({
      start: { rowKey, columnId },
      end: { rowKey, columnId },
    });
    this.grid.requestUpdate();
  }



  onCellOver(rowKey: string, columnId: string): void {
    if (!this.dragging || !this.ranges.length) return;
    this.ranges[this.ranges.length - 1] = {
      start: this.dragging,
      end: { rowKey, columnId },
    };
    this.grid.requestUpdate();
  }



  onCellUp(): void {
    if (!this.dragging) return;
    this.dragging = undefined;
    this.fire('range-selection-changed', { ranges: this.getSelectedRanges() });
  }



  protected onCellKey(
    event: KeyboardEvent,
    id: string,
    field: string | undefined,
  ): void {
    if (!field) return;
    if (
      this.unit === 'range' &&
      event.shiftKey &&
      event.key.startsWith('Arrow')
    ) {
      const rows = this.rowsList().map((r) => r.key);
      const cols = this.leafIds();
      const last = this.ranges.at(-1) ?? {
        start: { rowKey: id, columnId: field },
        end: { rowKey: id, columnId: field },
      };
      let r = rows.indexOf(last.end.rowKey);
      let c = cols.indexOf(last.end.columnId);
      if (event.key === 'ArrowDown') r++;
      else if (event.key === 'ArrowUp') r--;
      else if (event.key === 'ArrowRight') c++;
      else c--;
      const rowKey = rows[r];
      const columnId = cols[c];
      if (!rowKey || !columnId) return;
      const next = { start: last.start, end: { rowKey, columnId } };
      if (this.ranges.length) this.ranges[this.ranges.length - 1] = next;
      else this.ranges.push(next);
      this.fire('range-selection-changed', {
        ranges: this.getSelectedRanges(),
      });
      this.grid.requestUpdate();
    } else if (
      this.unit === 'cell' &&
      (event.key === ' ' || event.key === 'Enter')
    ) {
      event.preventDefault();
      this.selectCell(id, field, { toggle: true });
    }
  }
}
