/** Where cells and blocks sit inside the drawn stage. */
import type { StyleInfo } from 'lit/directives/style-map.js';
import type { CellRect } from '@warlockcode/warui-core/spreadsheet/address';
import {
  COLUMN_HEADER_HEIGHT,
  ROW_HEADER_WIDTH,
  type Axis,
} from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

/** Formats a number as a CSS pixel length. */
export const formatPixels = (n: number): string =>
  `${Math.round(n * 100) / 100}px`;

/** Returns the DOM id of a cell, used by the grid to name its active cell. */
export const getCellId = (row: number, column: number): string =>
  `c-${row}-${column}`;

/** Position of an index inside the stage, after the headers. */
export const getPosition = (
  axis: Axis,
  index: number,
  scroll: number,
  header: number,
): number => header + axis.offset(index) - (index < axis.frozen ? 0 : scroll);

/** Returns where a column starts inside the stage. */
export const getColumnX = (ui: SpreadsheetUi, column: number) =>
  getPosition(ui.layout.columns, column, ui.scrollLeft, ROW_HEADER_WIDTH);
/** Returns where a row starts inside the stage. */
export const getRowY = (ui: SpreadsheetUi, row: number) =>
  getPosition(ui.layout.rows, row, ui.scrollTop, COLUMN_HEADER_HEIGHT);

/** The box of a block inside the stage. */
export function getBlockStyle(ui: SpreadsheetUi, rect: CellRect): StyleInfo {
  const { rows, columns } = ui.layout;
  const bottom = Math.min(rect.bottom, rows.count - 1);
  const right = Math.min(rect.right, columns.count - 1);
  return {
    'inset-inline-start': formatPixels(getColumnX(ui, rect.left)),
    top: formatPixels(getRowY(ui, rect.top)),
    width: formatPixels(
      getColumnX(ui, right) + columns.size(right) - getColumnX(ui, rect.left),
    ),
    height: formatPixels(
      getRowY(ui, bottom) + rows.size(bottom) - getRowY(ui, rect.top),
    ),
  };
}
