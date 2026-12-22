/** Pointer use of the grid: selecting, filling and resizing. */
import {
  rectContains,
  type CellPoint,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import { fillRange } from '@warlockcode/warui-core/spreadsheet/editing';
import { applyEdit, openEditor } from './spreadsheet-editor.js';
import {
  COLUMN_HEADER_HEIGHT,
  ROW_HEADER_WIDTH,
  type Axis,
} from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

function getIndexAt(axis: Axis, inStage: number, scroll: number): number {
  const frozen = axis.offset(axis.frozen);
  return axis.at(Math.max(0, inStage < frozen ? inStage : inStage + scroll));
}

/** The cell under a pointer, clamped to the sheet. */
export function getCellAt(ui: SpreadsheetUi, event: PointerEvent): CellPoint {
  const box = ui.grid!.getBoundingClientRect();
  const rtl = ui.host.matches(':dir(rtl)');
  const x =
    (rtl ? box.right - event.clientX : event.clientX - box.left) -
    ROW_HEADER_WIDTH;
  const y = event.clientY - box.top - COLUMN_HEADER_HEIGHT;
  return {
    row: getIndexAt(ui.layout.rows, y, ui.scrollTop),
    column: getIndexAt(ui.layout.columns, x, ui.scrollLeft),
  };
}

function handleHeaderSelect(
  ui: SpreadsheetUi,
  target: HTMLElement,
  extend: boolean,
): boolean {
  const { rows, columns } = ui.session.sheet.meta;
  const column = target.closest<HTMLElement>('[data-column-header]');
  const row = target.closest<HTMLElement>('[data-row-header]');
  if (target.closest('[data-corner]'))
    ui.session.selectRect({
      top: 0,
      left: 0,
      bottom: rows - 1,
      right: columns - 1,
    });
  else if (column) {
    const at = Number(column.dataset['columnHeader']);
    const from = extend ? ui.session.selection.anchor.column : at;
    ui.session.selectRect({
      top: 0,
      bottom: rows - 1,
      left: Math.min(from, at),
      right: Math.max(from, at),
    });
  } else if (row) {
    const at = Number(row.dataset['rowHeader']);
    const from = extend ? ui.session.selection.anchor.row : at;
    ui.session.selectRect({
      left: 0,
      right: columns - 1,
      top: Math.min(from, at),
      bottom: Math.max(from, at),
    });
  } else return false;
  return true;
}

function createDrag(ui: SpreadsheetUi, event: PointerEvent): void {
  const target = event.target as HTMLElement;
  const resize = target.dataset['resize'] as 'column' | 'row' | undefined;
  if (resize) {
    const index = Number(target.dataset['index']);
    const axis = resize === 'column' ? ui.layout.columns : ui.layout.rows;
    ui.drag = {
      kind: resize,
      pointerId: event.pointerId,
      index,
      start: resize === 'column' ? event.clientX : event.clientY,
      size: axis.size(index),
    };
  } else if (target.dataset['fill'] !== undefined)
    ui.drag = { kind: 'fill', pointerId: event.pointerId };
  else ui.drag = { kind: 'select', pointerId: event.pointerId };
  try {
    ui.grid!.setPointerCapture(event.pointerId);
  } catch {
    // A synthetic pointer cannot be captured; the drag still works.
  }
}

/** Starts a selection, fill or resize drag from where the pointer went down. */
export function handlePointerDown(
  ui: SpreadsheetUi,
  event: PointerEvent,
): void {
  const target = event.target as HTMLElement;
  if (event.button !== 0 || target.closest('.editor, .note')) return;
  if (ui.editor && !applyEdit(ui)) return void event.preventDefault();
  const touch = event.pointerType === 'touch';
  const handle = target.dataset['resize'] ?? target.dataset['fill'];
  if (handle === undefined) {
    // Touch scrolls with a drag, so only a tap selects (see click).
    if (touch) return;
    event.preventDefault();
    ui.focusGrid();
    if (handleHeaderSelect(ui, target, event.shiftKey)) return;
    if (!target.closest('[data-row]')) return;
    ui.session.select(getCellAt(ui, event), event.shiftKey);
  }
  event.preventDefault();
  createDrag(ui, event);
}

/** Selects the cell or header under a touch tap. */
export function handleTap(ui: SpreadsheetUi, event: PointerEvent): void {
  if (event.pointerType !== 'touch') return;
  const target = event.target as HTMLElement;
  if (handleHeaderSelect(ui, target, false)) return;
  const cell = target.closest<HTMLElement>('[data-row]');
  if (!cell || ui.editor) return;
  ui.session.select({
    row: Number(cell.dataset['row']),
    column: Number(cell.dataset['column']),
  });
  ui.focusGrid();
}

/** The block a fill drag covers: the selection stretched along one axis. */
function getFillTarget(range: CellRect, at: CellPoint): CellRect | undefined {
  if (rectContains(range, at.row, at.column)) return undefined;
  const down = Math.max(at.row - range.bottom, range.top - at.row, 0);
  const across = Math.max(at.column - range.right, range.left - at.column, 0);
  return down >= across
    ? {
        ...range,
        top: Math.min(range.top, at.row),
        bottom: Math.max(range.bottom, at.row),
      }
    : {
        ...range,
        left: Math.min(range.left, at.column),
        right: Math.max(range.right, at.column),
      };
}

/** Follows the pointer during a selection, fill or resize drag. */
export function handlePointerMove(
  ui: SpreadsheetUi,
  event: PointerEvent,
): void {
  const drag = ui.drag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (drag.kind === 'column' || drag.kind === 'row') {
    const rtl = drag.kind === 'column' && ui.host.matches(':dir(rtl)') ? -1 : 1;
    const delta =
      (drag.kind === 'column' ? event.clientX : event.clientY) - drag.start!;
    applySize(ui, drag.kind, drag.index!, drag.size! + delta * rtl, false);
    return;
  }
  const at = getCellAt(ui, event);
  if (drag.kind === 'select') {
    ui.session.select(at, true);
    ui.reveal(at);
  } else {
    drag.target = getFillTarget(ui.session.range, at);
    ui.refresh();
  }
}

/** Sets a width or a height; previews skip the history until `done`. */
export function applySize(
  ui: SpreadsheetUi,
  kind: 'column' | 'row',
  index: number,
  size: number,
  done: boolean,
): void {
  const sheet = ui.session.sheet;
  const field = kind === 'column' ? 'widths' : 'heights';
  const next = Math.round(Math.min(Math.max(size, 24), 800));
  const meta = { [field]: { ...sheet.meta[field], [index]: next } };
  if (done) ui.session.commit([{ type: 'meta', sheet, meta }], 'layout');
  else {
    sheet.meta = { ...sheet.meta, ...meta };
    ui.refresh();
  }
}

/** Ends the drag and applies the fill or the new size. */
export function handlePointerUp(ui: SpreadsheetUi, event: PointerEvent): void {
  const drag = ui.drag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  ui.drag = undefined;
  if (drag.kind === 'column' || drag.kind === 'row') {
    const axis = drag.kind === 'column' ? ui.layout.columns : ui.layout.rows;
    const size = axis.size(drag.index!);
    if (Math.round(size) !== Math.round(drag.size!)) {
      applySize(ui, drag.kind, drag.index!, drag.size!, false);
      applySize(ui, drag.kind, drag.index!, size, true);
    }
  } else if (drag.kind === 'fill' && drag.target) {
    const source = ui.session.range;
    if (ui.host.readonly) return;
    if (
      ui.session.commit(
        fillRange(ui.session.sheet, source, drag.target),
        'fill',
      )
    )
      ui.session.selectRect(drag.target);
  }
  ui.refresh();
}

/** Opens the editor of the cell that was double clicked. */
export function handleDoubleClick(ui: SpreadsheetUi, event: MouseEvent): void {
  if ((event.target as HTMLElement).closest('[data-row]')) openEditor(ui);
}
