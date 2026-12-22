/** An XLSX file of the whole workbook, built with the shared XLSX writer parts. */
import {
  createWorkbookContext,
  packageXlsx,
  relationshipNamespace,
  sheetNamespace,
  sheetProtectionXml,
  xmlEscape,
  xmlHeader,
  type XlsxSheetBundle,
} from '../grid/xlsx-parts.js';
import {
  columnLettersToIndex,
  formatAddress,
  indexToColumnLetters,
  cellKey,
} from './address.js';
import type { BookState, SheetState } from './model.js';
import { filteredRows } from './sort-filter.js';
import {
  rowsXml,
  type CellValueOf,
  type Register,
} from './xlsx/cells-write.js';
import { COLUMN_UNIT } from './xlsx/layout-read.js';
import { noteParts } from './xlsx/notes-write.js';
import {
  conditionalXml,
  filterXml,
  validationsXml,
} from './xlsx/rules-write.js';

export interface XlsxExportOptions {
  readonly activeSheet?: number;
  /** The shown text of a cell, which a filter compares. */
  readonly text?: (sheet: SheetState, row: number, column: number) => string;
}

function viewXml({ meta }: SheetState, active: boolean): string {
  const { frozenRows: r, frozenColumns: c } = meta;
  if (!r && !c && !active) return '';
  const pane = r && c ? 'bottomRight' : r ? 'bottomLeft' : 'topRight';
  const frozen =
    r || c
      ? `<pane${c ? ` xSplit="${c}"` : ''}${r ? ` ySplit="${r}"` : ''} topLeftCell="${formatAddress(r, c)}" activePane="${pane}" state="frozen"/>`
      : '';
  return `<sheetViews><sheetView${active ? ' tabSelected="1"' : ''} workbookViewId="0">${frozen}</sheetView></sheetViews>`;
}

function columnsXml({ meta }: SheetState): string {
  const hidden = new Set(meta.hiddenColumns);
  const columns = new Set([...Object.keys(meta.widths).map(Number), ...hidden]);
  const xml = [...columns]
    .sort((a, b) => a - b)
    .map((i) => {
      const own = meta.widths[i];
      const width = ((own ?? 100) / COLUMN_UNIT).toFixed(2);
      return `<col min="${i + 1}" max="${i + 1}" width="${width}"${own ? ' customWidth="1"' : ''}${hidden.has(i) ? ' hidden="1"' : ''}/>`;
    })
    .join('');
  return xml ? `<cols>${xml}</cols>` : '';
}

function mergesXml({ meta }: SheetState): string {
  const { merges } = meta;
  return merges.length
    ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${xmlEscape(m)}"/>`).join('')}</mergeCells>`
    : '';
}

interface Writing {
  readonly value: CellValueOf;
  readonly register: Register;
  readonly dxfs: string[];
  readonly options: XlsxExportOptions;
}

function filteredOf(sheet: SheetState, writing: Writing): readonly number[] {
  const text =
    writing.options.text ??
    ((s: SheetState, row: number, column: number) =>
      String(writing.value(s, cellKey(row, column)) ?? ''));
  return filteredRows(
    sheet.meta.filter,
    (row, column) => text(sheet, row, column),
    columnLettersToIndex,
  );
}

function sheetBundle(
  sheet: SheetState,
  index: number,
  writing: Writing,
): XlsxSheetBundle {
  const { meta } = sheet;
  const size = `A1:${indexToColumnLetters(meta.columns - 1)}${meta.rows}`;
  const notes = noteParts(sheet, index);
  const rows = rowsXml(
    sheet,
    writing.value,
    writing.register,
    filteredOf(sheet, writing),
  );
  const active = index === (writing.options.activeSheet ?? 0);
  const body = [
    `<dimension ref="${size}"/>`,
    viewXml(sheet, active),
    columnsXml(sheet),
    `<sheetData>${rows}</sheetData>`,
    meta.protected ? sheetProtectionXml({}) : '',
    filterXml(meta),
    mergesXml(sheet),
    conditionalXml(meta, writing.dxfs),
    validationsXml(meta),
    notes.xml,
  ].join('');
  return {
    name: sheet.name,
    sheetXml: `${xmlHeader}<worksheet xmlns="${sheetNamespace}" xmlns:r="${relationshipNamespace}">${body}</worksheet>`,
    rels: notes.rels,
    parts: notes.parts,
    overrides: notes.overrides,
    ...(meta.filter && { filterRange: meta.filter.range }),
  };
}

export function workbookToXlsx(
  book: BookState,
  value: CellValueOf,
  options: XlsxExportOptions = {},
): Uint8Array<ArrayBuffer> {
  const context = createWorkbookContext(() => undefined);
  const dxfs: string[] = [];
  const writing: Writing = {
    value,
    options,
    dxfs,
    register: (s) => context.registry.resolve(s),
  };
  const bundles = book.sheets.map((sheet, i) => sheetBundle(sheet, i, writing));
  // The styles of conditional formats go into the same style sheet.
  const toXml = context.registry.toXml.bind(context.registry);
  context.registry.toXml = (namespace) =>
    toXml(namespace).replace(
      '</styleSheet>',
      `<dxfs count="${dxfs.length}">${dxfs.join('')}</dxfs></styleSheet>`,
    );
  return packageXlsx(bundles, context, '1900');
}
