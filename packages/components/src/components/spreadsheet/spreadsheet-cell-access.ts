/** Reading and writing one cell by its `B3` address, for the public methods. */
import {
  cellKey,
  parseAddress,
} from '@warlockcode/warui-core/spreadsheet/address';
import {
  setCell,
  withContent,
} from '@warlockcode/warui-core/spreadsheet/editing';
import { parseEntry } from '@warlockcode/warui-core/spreadsheet/input';
import type { SheetState } from '@warlockcode/warui-core/spreadsheet/model';
import type { SpreadsheetSession } from './spreadsheet-session.js';
import type { WarCellValue } from './spreadsheet-types.js';

/** Returns the sheet with this name, or the shown sheet. */
export function getSheetByName(
  session: SpreadsheetSession,
  name?: string,
): SheetState | undefined {
  return name === undefined
    ? session.sheet
    : session.book.sheets.find((s) => s.name === name);
}

/** Returns the computed value, formula and shown text of a cell. */
export function getCellContent(
  session: SpreadsheetSession,
  address: string,
  sheetName?: string,
): { value: WarCellValue | null; formula?: string; text: string } | undefined {
  const at = parseAddress(address);
  const sheet = getSheetByName(session, sheetName);
  if (!at || !sheet) return undefined;
  const result = session.value(at.row, at.column, sheet);
  const formula = sheet.cells.get(cellKey(at.row, at.column))?.f;
  return {
    value:
      result instanceof Error ? (result as { code?: string }).code! : result,
    ...(formula !== undefined && { formula }),
    text: session.text(at.row, at.column, sheet),
  };
}

/** Writes a cell as if the input were typed. */
export function setCellContent(
  session: SpreadsheetSession,
  address: string,
  input: WarCellValue | null,
  sheetName?: string,
): boolean {
  const at = parseAddress(address);
  const sheet = getSheetByName(session, sheetName);
  if (!at || !sheet) return false;
  const old = sheet.cells.get(cellKey(at.row, at.column));
  const next =
    typeof input === 'string'
      ? parseEntry(input, session.format, old?.s)
      : { v: input ?? undefined };
  return session.commit(
    [setCell(sheet, at.row, at.column, withContent(old, next))],
    'edit',
  );
}
