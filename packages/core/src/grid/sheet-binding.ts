import { GridConfigError } from './create-grid.js';
import {
  createMatrixSource,
  type MatrixSource,
  type MatrixSourceResult,
} from './matrix-binding.js';

/** 0 -> A, 25 -> Z, 26 -> AA. */
export function columnLabel(index: number): string {
  if (!Number.isInteger(index) || index < 0)
    throw new GridConfigError('index', `invalid column index ${index}`);
  let n = index + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export type AddressResult =
  | { readonly ok: true; readonly row: number; readonly column: number }
  | {
      readonly ok: false;
      readonly code: 'invalid' | 'out-of-bounds';
      readonly message: string;
    };

export interface SheetCoordinates {
  readonly rowCount: number;
  readonly columnCount: number;
  readonly columnLabels: readonly string[];
  /** Row labels start at 1. */
  rowLabel(row: number): string;
  addressToCell(address: string): AddressResult;
  cellToAddress(row: number, column: number): string;
}

const ADDRESS = /^([A-Za-z]{1,7})([0-9]{1,9})$/;

/** Logical coordinates for a sheet of the given size. Independent of viewport recycling. */
export function sheetCoordinates(
  rowCount: number,
  columnCount: number,
): SheetCoordinates {
  const dim = (n: number, path: string) => {
    if (!Number.isInteger(n) || n < 0)
      throw new GridConfigError(path, `invalid dimension ${n}`);
  };
  dim(rowCount, 'rowCount');
  dim(columnCount, 'columnCount');
  return {
    rowCount,
    columnCount,
    columnLabels: Array.from({ length: columnCount }, (_, i) => columnLabel(i)),
    rowLabel: (row) => String(row + 1),
    cellToAddress: (row, column) => `${columnLabel(column)}${row + 1}`,
    addressToCell(address) {
      const match = ADDRESS.exec(address.trim());
      if (!match)
        return {
          ok: false,
          code: 'invalid',
          message: `invalid address "${address}"`,
        };
      const letters = match[1]!.toUpperCase();
      let column = 0;
      for (const ch of letters) column = column * 26 + (ch.charCodeAt(0) - 64);
      column -= 1;
      // Leading zeros in the row label are tolerated: A012 is A12.
      const row = Number(match[2]) - 1;
      if (row < 0)
        return {
          ok: false,
          code: 'invalid',
          message: `row 0 does not exist in "${address}"`,
        };
      if (row >= rowCount || column >= columnCount)
        return {
          ok: false,
          code: 'out-of-bounds',
          message: `${address.toUpperCase()} is outside the ${columnLabel(Math.max(columnCount - 1, 0))}${rowCount} sheet`,
        };
      return { ok: true, row, column };
    },
  };
}

export interface SheetSource {
  readonly matrix: MatrixSource;
  readonly coordinates: SheetCoordinates;
  getAddressValue(
    address: string,
  ): { ok: true; value: unknown } | Extract<AddressResult, { ok: false }>;
}

export type SheetResult =
  | { readonly ok: true; readonly sheet: SheetSource }
  | Extract<MatrixSourceResult, { ok: false }>;

/** Sheet preset over a row-major matrix: lettered columns, numbered rows. */
export function createSheet(
  data: unknown[][],
  columnCount: number,
): SheetResult {
  const keys = Array.from({ length: columnCount }, (_, i) => columnLabel(i));
  const matrix = createMatrixSource({
    data,
    arrayLayout: 'rows',
    columnKeys: keys,
  });
  if (!matrix.ok) return matrix;
  const coordinates = sheetCoordinates(matrix.source.rowCount, columnCount);
  return {
    ok: true,
    sheet: {
      matrix: matrix.source,
      coordinates,
      getAddressValue(address) {
        const cell = coordinates.addressToCell(address);
        if (!cell.ok) return cell;
        return {
          ok: true,
          value: matrix.source.getCellValue(cell.row, cell.column),
        };
      },
    },
  };
}
