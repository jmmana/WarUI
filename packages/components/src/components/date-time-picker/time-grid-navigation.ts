import { type TimeGridCell, type TimeGridFilter, parseFilterExpression, isFilterMatching } from './time-grid-parsing.js';
import { TimeGridHistory } from './time-grid-history.js';


/** Cell navigation and filters of the time grid model. */
export class TimeGridNavigation extends TimeGridHistory {
  // ---- F11: navigation --------------------------------------------------------

  protected nextCell(
    cell: TimeGridCell,
    dRow: number,
    dCol: number,
  ): TimeGridCell | undefined {
    let row = cell.row;
    let col = this.columns.indexOf(cell.column);
    for (
      let guard = 0;
      guard < this.rows.length * this.columns.length + 1;
      guard++
    ) {
      col += dCol;
      row += dRow;
      if (col >= this.columns.length) {
        if (!this.options.wrapNavigation) return undefined;
        col = 0;
        row += 1;
      } else if (col < 0) {
        if (!this.options.wrapNavigation) return undefined;
        col = this.columns.length - 1;
        row -= 1;
      }
      if (row < 0 || row >= this.rows.length) return undefined;
      const next = { row, column: this.columns[col] ?? '' };
      if (!this.options.skipNonEditable || this.isEditable(next)) return next;
      dRow = 0;
      if (dCol === 0) dRow = Math.sign(row - cell.row) || 1;
    }
    return undefined;
  }


  protected moveTo(next: TimeGridCell | undefined): boolean {
    if (!next) return false;
    this.current = next;
    this.emit('cellNav', next);
    if (this.options.keepEditingOnNavigate) this.begin('enter', next);
    return true;
  }


  tab(backwards = false): boolean {
    if (this.editing && !this.commitEdit()) return false;
    return this.moveTo(this.nextCell(this.current, 0, backwards ? -1 : 1));
  }


  enter(): boolean {
    if (!this.editing) return this.begin('enter');
    if (!this.commitEdit()) return false;
    if (this.options.enterBehavior === 'commitAndMoveDown')
      return this.moveTo(this.nextCell(this.current, 1, 0));
    return true;
  }


  // ---- F14 / F15: filters -----------------------------------------------------

  setFilter(column: string, filter: TimeGridFilter | undefined): void {
    if (filter) this.filters.set(column, filter);
    else this.filters.delete(column);
    this.emit('filterChanged', { column, filter });
  }


  setFilterText(column: string, text: string): boolean {
    const filter = parseFilterExpression(text);
    if (!filter) {
      this.emit('filterParseError', { column, text });
      return false;
    }
    this.setFilter(column, filter);
    return true;
  }


  clearFilter(column?: string): void {
    if (column === undefined) this.filters.clear();
    else this.filters.delete(column);
    this.emit('filterChanged', { column, filter: undefined });
  }


  getFilter(column: string): TimeGridFilter | undefined {
    return this.filters.get(column);
  }


  /** Row indexes that pass every active filter. */
  visibleRows(): number[] {
    return this.rows
      .map((row, index) => ({ row, index }))
      .filter(({ row }) =>
        [...this.filters].every(([column, f]) =>
          isFilterMatching(row[column] ?? null, f),
        ),
      )
      .map(({ index }) => index);
  }
}
