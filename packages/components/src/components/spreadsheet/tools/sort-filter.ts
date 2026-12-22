/** Sorting the selection and filtering a block by the values of its columns. */
import {
  columnLettersToIndex,
  formatRect,
  indexToColumnLetters,
  parseRect,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import {
  filteredRows,
  sortRange,
} from '@warlockcode/warui-core/spreadsheet/sort-filter';
import type { WarRangeFilter } from '@warlockcode/warui-core/spreadsheet/model';
import type { SpreadsheetUi } from '../spreadsheet-ui.js';

/** The block a command works on: the selection, or the used block around the active cell. */
export function getDataBlock(ui: SpreadsheetUi): CellRect {
  const range = ui.session.range;
  if (range.top !== range.bottom || range.left !== range.right) return range;
  const filled = (row: number, column: number) =>
    ui.session.value(row, column) !== null;
  let { top, bottom, left, right } = range;
  const { rows, columns } = ui.session.sheet.meta;
  const rowUsed = (row: number) => {
    for (let c = left; c <= right; c++) if (filled(row, c)) return true;
    return false;
  };
  while (left > 0 && filled(range.top, left - 1)) left--;
  while (right < columns - 1 && filled(range.top, right + 1)) right++;
  while (top > 0 && rowUsed(top - 1)) top--;
  while (bottom < rows - 1 && rowUsed(bottom + 1)) bottom++;
  return { top, bottom, left, right };
}

/** A first row of texts over at least one other kind of value reads as a header. */
function hasHeader(ui: SpreadsheetUi, rect: CellRect): boolean {
  if (rect.bottom <= rect.top) return false;
  let hasOtherKind = false;
  for (let c = rect.left; c <= rect.right; c++) {
    if (typeof ui.session.value(rect.top, c) !== 'string') return false;
    const below = ui.session.value(rect.top + 1, c);
    hasOtherKind ||= below !== null && typeof below !== 'string';
  }
  return hasOtherKind;
}

/** Sorts the rows of the data block by the column of the active cell. */
export function applySort(ui: SpreadsheetUi, descending: boolean): boolean {
  const block = getDataBlock(ui);
  const column = ui.session.selection.active.column;
  const rect = hasHeader(ui, block) ? { ...block, top: block.top + 1 } : block;
  const operations = sortRange(ui.session.sheet, {
    rect,
    column,
    descending,
    locale: ui.session.format.locale,
    value: (r, c) => ui.session.value(r, c),
  });
  return ui.session.commit(operations, 'sort');
}

/** Recomputes the rows the current filter hides. */
export function applyFilters(ui: SpreadsheetUi): void {
  const next = filteredRows(
    ui.session.sheet.meta.filter,
    (r, c) => ui.session.text(r, c),
    columnLettersToIndex,
  );
  if (next.join() !== ui.filtered.join()) ui.filtered = next;
}

export interface FilterState {
  readonly filter: WarRangeFilter;
  readonly column: string;
  /** Every text of the column, sorted. */
  readonly values: readonly string[];
  readonly accepted: ReadonlySet<string>;
}

/** What the filter menu of the active column shows. */
export function getFilterState(ui: SpreadsheetUi): FilterState {
  const column = ui.session.selection.active.column;
  const current = ui.session.sheet.meta.filter;
  const rect = current ? parseRect(current.range)! : getDataBlock(ui);
  const filter = current ?? { range: formatRect(rect), columns: {} };
  const values = new Set<string>();
  for (let row = rect.top + 1; row <= rect.bottom; row++)
    values.add(ui.session.text(row, column));
  const letters = indexToColumnLetters(column);
  return {
    filter,
    column: letters,
    values: [...values].sort((a, b) =>
      a.localeCompare(b, ui.session.format.locale, { numeric: true }),
    ),
    accepted: new Set(filter.columns[letters] ?? values),
  };
}

/** Sets the values shown by the filter of a column. */
export function setFilter(
  ui: SpreadsheetUi,
  filter: WarRangeFilter | undefined,
): void {
  ui.session.commit(
    [{ type: 'meta', sheet: ui.session.sheet, meta: { filter } }],
    'filter',
  );
}
