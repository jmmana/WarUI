/** What is drawn over the cells: selection outline, fill handle and comment. */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  cellKey,
  formatAddress,
} from '@warlockcode/warui-core/spreadsheet/address';
import {
  formatPixels,
  getBlockStyle,
  getColumnX,
  getRowY,
} from './spreadsheet-geometry.js';
import {
  COLUMN_HEADER_HEIGHT,
  ROW_HEADER_WIDTH,
} from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

/** Renders the selection outline, the fill handle and the fill preview. */
export function renderOutlines(ui: SpreadsheetUi) {
  const range = ui.session.range;
  const target = ui.drag?.target;
  const end = getBlockStyle(ui, range);
  return html`<div class="outline" style=${styleMap(end)}>
      ${
        ui.host.readonly
          ? nothing
          : html`<span class="fill-handle" data-fill aria-hidden="true"></span>`
      }
    </div>
    ${target ? html`<div class="outline preview" style=${styleMap(getBlockStyle(ui, target))}></div>` : nothing}`;
}

/** Whether a cell is inside the window, so that its comment can point at it. */
function isOnScreen(ui: SpreadsheetUi, row: number, column: number): boolean {
  const x = getColumnX(ui, column) - ROW_HEADER_WIDTH;
  const y = getRowY(ui, row) - COLUMN_HEADER_HEIGHT;
  return x >= 0 && y >= 0 && x < ui.viewport.width && y < ui.viewport.height;
}

/** Renders the comment box of the active cell. */
export function renderNote(ui: SpreadsheetUi) {
  const { row, column } = ui.session.selection.active;
  const text = ui.session.sheet.cells.get(cellKey(row, column))?.note;
  if (text === undefined || ui.editor || !isOnScreen(ui, row, column))
    return nothing;
  const style = {
    'inset-inline-start': formatPixels(
      getColumnX(ui, column) + ui.layout.columns.size(column) + 4,
    ),
    top: formatPixels(getRowY(ui, row)),
  };
  const label = `${ui.text('comment')} ${formatAddress(row, column)}`;
  // Nothing around the slot: the box keeps the line breaks of the comment.
  // prettier-ignore
  return html`<div
    class="note"
    part="comment"
    role="note"
    aria-label=${label}
    style=${styleMap(style)}
  ><slot name="comment">${text}</slot></div>`;
}
