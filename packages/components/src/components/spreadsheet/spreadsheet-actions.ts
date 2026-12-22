/** The commands the keyboard, the toolbar and the public methods share. */
import {
  cellKey,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import {
  clearRange,
  fillRange,
  styleRange,
  toggleMerge,
} from '@warlockcode/warui-core/spreadsheet/editing';
import type { WarCellStyle } from '@warlockcode/warui-core/spreadsheet/model';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

/** Runs `run` when every selected cell may change, else says why not. */
function applyWhenEditable(
  ui: SpreadsheetUi,
  run: (range: CellRect) => void,
): void {
  if (ui.editableRange()) run(ui.session.range);
  else ui.say(ui.text('lockedCell'));
}

/** Empties the contents of the selected cells that are not protected. */
export function applyClear(ui: SpreadsheetUi): void {
  applyWhenEditable(ui, (range) => {
    ui.session.commit(clearRange(ui.session.sheet, range), 'clear');
  });
}

/** Applies a style to every cell of the selection. */
export function applyStyle(
  ui: SpreadsheetUi,
  patch: Partial<WarCellStyle>,
): void {
  applyWhenEditable(ui, (range) => {
    ui.session.commit(
      styleRange(ui.session.sheet, range, () => patch),
      'format',
    );
  });
}

/** Switches a flag to the opposite of the active cell's. */
export function toggleStyle(
  ui: SpreadsheetUi,
  flag: 'bold' | 'italic' | 'wrap',
): void {
  const { row, column } = ui.session.selection.active;
  const on = ui.session.sheet.cells.get(cellKey(row, column))?.s?.[flag];
  applyStyle(ui, { [flag]: !on });
}

/** Ctrl+D and Ctrl+R: repeats the first row or column over the selection. */
export function applyFill(ui: SpreadsheetUi, way: 'down' | 'right'): void {
  applyWhenEditable(ui, (range) => {
    const source =
      way === 'down'
        ? { ...range, bottom: range.top }
        : { ...range, right: range.left };
    ui.session.commit(fillRange(ui.session.sheet, source, range), 'fill');
  });
}

/** Merges the selected cells, or splits them when they are already merged. */
export function toggleMergedCells(ui: SpreadsheetUi): void {
  applyWhenEditable(ui, (range) => {
    ui.session.commit(toggleMerge(ui.session.sheet, range), 'format');
  });
}
