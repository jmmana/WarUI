/** CSV and XLSX import and export (loaded on the first use). */
import {
  cellKey,
  formatAddress,
} from '@warlockcode/warui-core/spreadsheet/address';
import { csvRows, sheetToCsv } from '@warlockcode/warui-core/spreadsheet/csv';
import { createCalculationEngine } from '@warlockcode/warui-core/spreadsheet/engine';
import { parseEntry } from '@warlockcode/warui-core/spreadsheet/input';
import type {
  WarSheetCell,
  WarWorkbook,
} from '@warlockcode/warui-core/spreadsheet/model';
import { usesDecimalComma } from '@warlockcode/warui-core/spreadsheet/locale-formula';
import { workbookToXlsx } from '@warlockcode/warui-core/spreadsheet/xlsx-export';
import { xlsxToWorkbook } from '@warlockcode/warui-core/spreadsheet/xlsx-import';
import type { SpreadsheetSession } from '../spreadsheet-session.js';

export interface FileLimits {
  readonly maxBytes: number;
  readonly maxCells: number;
}

const xlsxType =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function exportCsv(session: SpreadsheetSession): Blob {
  const { sheet, format } = session;
  const text = sheetToCsv(
    sheet,
    (row, column) => {
      const value = session.value(row, column);
      const style = sheet.cells.get(cellKey(row, column))?.s;
      // Formatted numbers would lose precision; dates need their text.
      return style?.format === 'date' || typeof value !== 'number'
        ? session.text(row, column)
        : value;
    },
    usesDecimalComma(format.locale) ? ';' : ',',
  );
  return new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' });
}

export function exportXlsx(session: SpreadsheetSession): Blob {
  let engine = session.engine;
  if (!engine) {
    engine = createCalculationEngine(() => session.book);
    engine.rebuild();
  }
  const bytes = workbookToXlsx(session.book, engine.value);
  return new Blob([bytes], { type: xlsxType });
}

/** A CSV file becomes a sheet of entries; formulas in it stay text. */
function csvWorkbook(
  session: SpreadsheetSession,
  bytes: ArrayBuffer,
  name: string,
  limits: FileLimits,
): WarWorkbook {
  const rows = csvRows(bytes);
  if (rows.reduce((n, row) => n + row.length, 0) > limits.maxCells)
    throw new RangeError('too-large');
  const cells: Record<string, WarSheetCell> = {};
  rows.forEach((row, r) =>
    row.forEach((text, c) => {
      if (text === '') return;
      cells[formatAddress(r, c)] = text.startsWith('=')
        ? { v: text }
        : parseEntry(text, session.format);
    }),
  );
  return { sheets: [{ name, cells }] };
}

/** The workbook of a file, or an error beyond the limits. */
export async function readFile(
  session: SpreadsheetSession,
  file: File,
  limits: FileLimits,
): Promise<WarWorkbook> {
  if (file.size > limits.maxBytes) throw new RangeError('too-large');
  const bytes = await file.arrayBuffer();
  if (/\.xlsx$/i.test(file.name))
    return xlsxToWorkbook(new Uint8Array(bytes), limits);
  return csvWorkbook(session, bytes, file.name.replace(/\.[^.]+$/, ''), limits);
}
