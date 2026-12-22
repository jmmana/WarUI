/** A worksheet part as the JSON form of a sheet. */
import { XlsxImportError } from '../../grid/xlsx-import.js';
import {
  getChild,
  getChildren,
  parseXmlTree,
  type XmlNode,
} from '../../ooxml/xml-tree.js';
import {
  columnLettersToIndex,
  formatAddress,
  maxSheetColumns,
  maxSheetRows,
  parseAddress,
  parseRect,
  rectContains,
} from '../address.js';
import type { WarRangeFilter, WarSheetCell, WarSheetData } from '../model.js';
import { defaultColumns, defaultRows } from '../workbook.js';
import { readCell, type CellContext } from './cells-read.js';
import {
  POINTS_PER_PIXEL,
  readColumns,
  readMerges,
  readView,
  reportSheetExtras,
} from './layout-read.js';
import { createReadError } from './package-read.js';
import {
  readConditionalFormats,
  readFilter,
  readValidations,
} from './rules-read.js';

export interface SheetSource {
  readonly xml: string;
  /** Comments by cell address. */
  readonly notes: ReadonlyMap<string, string>;
  /** Cells the file may still hold, counted across sheets. */
  readonly budget: { left: number };
  readonly maxCells: number;
  listOf: (formula: string) => string[] | undefined;
}

interface Rows {
  readonly cells: Record<string, WarSheetCell>;
  readonly heights: Record<string, number>;
  readonly hidden: number[];
  rows: number;
  columns: number;
}

function takeCell(
  node: XmlNode,
  at: { row: number; column: number },
  out: Rows,
  source: SheetSource,
  context: CellContext,
): void {
  if (at.row >= maxSheetRows || at.column >= maxSheetColumns)
    throw createReadError('A cell is outside the sheet.');
  const cell = readCell(node, at, context);
  if (!cell) return;
  out.rows = Math.max(out.rows, at.row + 1);
  out.columns = Math.max(out.columns, at.column + 1);
  // One far-away cell is enough to ask for billions of blanks.
  if (--source.budget.left < 0 || out.rows * out.columns > source.maxCells)
    throw new XlsxImportError('The sheet has too many cells.', 'too-large');
  out.cells[formatAddress(at.row, at.column)] = cell;
}

function takeRow(node: XmlNode, row: number, out: Rows): void {
  const a = node.attributes;
  if (a['hidden'] === '1' || a['hidden'] === 'true') out.hidden.push(row);
  if (a['customHeight'] === '1' && Number(a['ht']) > 0)
    out.heights[row] = Math.round(Number(a['ht']) / POINTS_PER_PIXEL);
}

/** Reads the sheet element by element, so that rows are not kept twice. */
function readRows(source: SheetSource, context: CellContext) {
  const out: Rows = {
    cells: {},
    heights: {},
    hidden: [],
    rows: 0,
    columns: 0,
  };
  let row = 0;
  let column = 0;
  const root = parseXmlTree(source.xml, createReadError, (node, parent) => {
    if (node.name === 'c' && parent.name === 'row') {
      const given = parseAddress(node.attributes['r'] ?? '');
      // A row without `r` follows the one before it.
      const at = given ?? {
        row: Number(parent.attributes['r'] ?? row + 1) - 1,
        column,
      };
      column = at.column + 1;
      takeCell(node, at, out, source, context);
      return true;
    }
    if (node.name !== 'row' || parent.name !== 'sheetData') return false;
    row = Number(node.attributes['r'] ?? row + 1);
    column = 0;
    takeRow(node, row, out);
    if (node.attributes['outlineLevel'])
      context.report.add('outline', context.sheet);
    return true;
  });
  return { root, out };
}

function addNotes(out: Rows, notes: ReadonlyMap<string, string>): void {
  for (const [address, note] of notes) {
    const at = parseAddress(address);
    if (!at) continue;
    out.rows = Math.max(out.rows, at.row + 1);
    out.columns = Math.max(out.columns, at.column + 1);
    const key = formatAddress(at.row, at.column);
    out.cells[key] = { ...out.cells[key], note };
  }
}

/** Rows hidden by the filter are not rows the user hid. */
function userHidden(
  out: Rows,
  filter: WarRangeFilter | undefined,
): readonly number[] {
  const rect = filter && parseRect(filter.range);
  const columns = Object.entries(filter?.columns ?? {});
  if (!rect || !columns.length) return out.hidden;
  return out.hidden.filter(
    (row) =>
      !rectContains(rect, row - 1, rect.left) ||
      row - 1 === rect.top ||
      columns.every(([letters, accepted]) => {
        const at = formatAddress(row - 1, columnLettersToIndex(letters));
        return accepted.includes(String(out.cells[at]?.v ?? ''));
      }),
  );
}

/** The shown size: what the file says is used, and never less than usual. */
function readSize(root: XmlNode, out: Rows, maxCells: number) {
  const ref = getChild(root, 'dimension')?.attributes['ref'] ?? '';
  const end = parseRect(ref);
  let rows = Math.max(out.rows, defaultRows, (end?.bottom ?? 0) + 1);
  const columns = Math.max(out.columns, defaultColumns, (end?.right ?? 0) + 1);
  if (rows * columns > Math.max(maxCells, defaultRows * defaultColumns))
    rows = Math.max(out.rows, defaultRows);
  return { rows, columns };
}

export function readSheet(
  name: string,
  source: SheetSource,
  context: CellContext,
): { sheet: WarSheetData; active: boolean } {
  const { report, styles } = context;
  const { root, out } = readRows(source, context);
  addNotes(out, source.notes);
  reportSheetExtras(root, name, report);
  const { active, ...panes } = readView(root, name, report);
  const filter = readFilter(root, name, report);
  const hidden = userHidden(out, filter);
  const protection = getChild(root, 'sheetProtection')?.attributes['sheet'];
  const validations = readValidations(root, name, report, source.listOf);
  const formats = readConditionalFormats(root, name, styles, report);
  const merges = readMerges(root);
  const columns = getChildren(root, 'cols').length;
  const sheet: WarSheetData = {
    name,
    ...readSize(root, out, source.maxCells),
    cells: out.cells,
    ...(columns && readColumns(root, name, out.columns, report)),
    ...(Object.keys(out.heights).length && { rowHeights: out.heights }),
    ...(hidden.length && { hiddenRows: hidden }),
    ...panes,
    ...(merges.length && { merges }),
    ...(formats.length && { conditionalFormats: formats }),
    ...(validations.length && { validations }),
    ...(filter && { filter }),
    ...((protection === '1' || protection === 'true') && { protected: true }),
  };
  return { sheet, active };
}
