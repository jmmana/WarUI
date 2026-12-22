/** The keyboard of the grid, after the WAI-ARIA grid pattern. */
import {
  cellKey,
  type CellPoint,
} from '@warlockcode/warui-core/spreadsheet/address';
import { clearSelection, fillFrom, toggleStyle } from './spreadsheet-actions.js';
import { startEdit } from './spreadsheet-editor.js';
import { nextShown, type Axis } from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

/** Ctrl+arrow: the end of the run of filled cells, or the next filled one. */
function edge(
  ui: SpreadsheetUi,
  from: CellPoint,
  rows: number,
  columns: number,
): CellPoint {
  const { layout, session } = ui;
  const step = (p: CellPoint): CellPoint => ({
    row: rows ? nextShown(layout.rows, p.row, rows) : p.row,
    column: columns ? nextShown(layout.columns, p.column, columns) : p.column,
  });
  const filled = (p: CellPoint) => {
    const cell = session.sheet.cells.get(cellKey(p.row, p.column));
    return cell?.v !== undefined || cell?.f !== undefined;
  };
  const same = (a: CellPoint, b: CellPoint) =>
    a.row === b.row && a.column === b.column;
  let at = from;
  let next = step(at);
  const inRun = filled(at) && filled(next);
  while (!same(at, next)) {
    if (inRun && !filled(next)) break;
    at = next;
    if (!inRun && filled(at)) break;
    next = step(at);
  }
  return at;
}

const page = (axis: Axis, index: number, pixels: number): number =>
  axis.at(Math.max(0, axis.offset(index) + pixels));

/** Where a navigation key leads from a cell; undefined for other keys. */
function target(
  ui: SpreadsheetUi,
  event: KeyboardEvent,
  from: CellPoint,
): CellPoint | undefined {
  const { rows, columns } = ui.layout;
  const jump = event.ctrlKey || event.metaKey;
  const forward = ui.host.matches(':dir(rtl)') ? -1 : 1;
  const arrow = (r: number, c: number): CellPoint =>
    jump
      ? edge(ui, from, r, c)
      : {
          row: r ? nextShown(rows, from.row, r) : from.row,
          column: c ? nextShown(columns, from.column, c) : from.column,
        };
  switch (event.key) {
    case 'ArrowUp':
      return arrow(-1, 0);
    case 'ArrowDown':
      return arrow(1, 0);
    case 'ArrowLeft':
      return arrow(0, -forward);
    case 'ArrowRight':
      return arrow(0, forward);
    case 'Home':
      return { row: jump ? 0 : from.row, column: 0 };
    case 'End':
      return lastCell(ui, jump ? undefined : from.row);
    case 'PageDown':
      return { ...from, row: page(rows, from.row, ui.viewport.height) };
    case 'PageUp':
      return { ...from, row: page(rows, from.row, -ui.viewport.height) };
    default:
      return undefined;
  }
}

/** The last used cell of a row, or of the sheet. */
function lastCell(ui: SpreadsheetUi, row?: number): CellPoint {
  let lastRow = 0;
  let column = 0;
  for (const key of ui.session.sheet.cells.keys()) {
    const r = Math.floor(key / 16_384);
    if (row !== undefined && r !== row) continue;
    lastRow = Math.max(lastRow, r);
    column = Math.max(column, key % 16_384);
  }
  return { row: row ?? lastRow, column };
}

function selectAxis(ui: SpreadsheetUi, axis: 'row' | 'column' | 'all'): void {
  const { rows, columns } = ui.session.sheet.meta;
  const r = ui.session.range;
  ui.session.selectRect({
    top: axis === 'row' ? r.top : 0,
    bottom: axis === 'row' ? r.bottom : rows - 1,
    left: axis === 'column' ? r.left : 0,
    right: axis === 'column' ? r.right : columns - 1,
  });
}

const shortcuts: Record<string, (ui: SpreadsheetUi, shift: boolean) => void> = {
  a: (ui) => selectAxis(ui, 'all'),
  b: (ui) => toggleStyle(ui, 'bold'),
  i: (ui) => toggleStyle(ui, 'italic'),
  d: (ui) => fillFrom(ui, 'down'),
  r: (ui) => fillFrom(ui, 'right'),
  z: (ui, shift) => void (shift ? ui.session.redo() : ui.session.undo()),
  y: (ui) => void ui.session.redo(),
  f: (ui) => ui.openTool('find'),
  ' ': (ui) => selectAxis(ui, 'column'),
};

/** Handles the keys that are not navigation. True when used. */
function command(ui: SpreadsheetUi, event: KeyboardEvent): boolean {
  const { key } = event;
  const control = event.ctrlKey || event.metaKey;
  if (control && (key === 'PageDown' || key === 'PageUp')) {
    ui.session.showSheet(ui.session.sheetIndex + (key === 'PageDown' ? 1 : -1));
    return true;
  }
  const shortcut = control && !event.altKey ? shortcuts[key.toLowerCase()] : undefined;
  if (shortcut) shortcut(ui, event.shiftKey);
  else if (key === ' ' && event.shiftKey) selectAxis(ui, 'row');
  else if (key === 'Enter' || key === 'F2') startEdit(ui);
  else if (key === 'Delete' || key === 'Backspace') clearSelection(ui);
  else if (key === 'Escape') {
    if (ui.tool) ui.closeTool();
    const { active } = ui.session.selection;
    ui.session.select(active);
  } else if (!control && [...key].length === 1) startEdit(ui, key);
  else if (key === 'Process') startEdit(ui, '');
  else return false;
  return true;
}

export function gridKey(ui: SpreadsheetUi, event: KeyboardEvent): void {
  if (event.defaultPrevented || ui.editor) return;
  const selection = ui.session.selection;
  const from = event.shiftKey ? selection.focus : selection.active;
  const next = target(ui, event, from);
  if (next) {
    ui.session.select(next, event.shiftKey);
    ui.reveal(next);
  } else if (!command(ui, event)) return;
  // A composed character still has to reach the editor.
  if (event.key !== 'Process') event.preventDefault();
  event.stopPropagation();
}
