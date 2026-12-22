import {
  columnLettersToIndex,
  indexToColumnLetters,
} from '../grid/cell-references.js';

/** Largest sheet the model accepts. */
export const maxSheetRows = 1_048_576;
export const maxSheetColumns = 16_384;

export { columnLettersToIndex, indexToColumnLetters };

/** Numeric key of a cell (zero-based row and column). */
export const cellKey = (row: number, column: number): number =>
  row * maxSheetColumns + column;
export const keyRow = (key: number): number =>
  Math.floor(key / maxSheetColumns);
export const keyColumn = (key: number): number => key % maxSheetColumns;

/** A block of cells, zero-based and inclusive. */
export interface CellRect {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

export interface CellPoint {
  readonly row: number;
  readonly column: number;
}

const addressRe = /^\$?([A-Za-z]{1,3})\$?([1-9]\d{0,6})$/;

/** Reads `B3` or `$B$3`; undefined when it is not an address inside the limits. */
export function parseAddress(text: string): CellPoint | undefined {
  const m = addressRe.exec(text.trim());
  if (!m) return undefined;
  const column = columnLettersToIndex(m[1]!);
  const row = Number(m[2]) - 1;
  return row < maxSheetRows && column < maxSheetColumns
    ? { row, column }
    : undefined;
}

export const formatAddress = (row: number, column: number): string =>
  `${indexToColumnLetters(column)}${row + 1}`;

/** The block spanned by two cells, in any order. */
export const rectOf = (a: CellPoint, b: CellPoint = a): CellRect => ({
  top: Math.min(a.row, b.row),
  left: Math.min(a.column, b.column),
  bottom: Math.max(a.row, b.row),
  right: Math.max(a.column, b.column),
});

/** Reads `A1` or `A1:C9`. */
export function parseRect(text: string): CellRect | undefined {
  const [from, to, rest] = text.split(':');
  const a = parseAddress(from ?? '');
  const b = to === undefined ? a : parseAddress(to);
  return a && b && rest === undefined ? rectOf(a, b) : undefined;
}

export function formatRect(rect: CellRect): string {
  const from = formatAddress(rect.top, rect.left);
  return rect.top === rect.bottom && rect.left === rect.right
    ? from
    : `${from}:${formatAddress(rect.bottom, rect.right)}`;
}

export const rectContains = (
  rect: CellRect,
  row: number,
  column: number,
): boolean =>
  row >= rect.top &&
  row <= rect.bottom &&
  column >= rect.left &&
  column <= rect.right;

export const rectsTouch = (a: CellRect, b: CellRect): boolean =>
  a.top <= b.bottom &&
  b.top <= a.bottom &&
  a.left <= b.right &&
  b.left <= a.right;
