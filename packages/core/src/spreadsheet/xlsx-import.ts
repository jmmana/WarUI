/**
 * The workbook of an XLSX file: values, formulas, formats, layout, rules and
 * comments, with the list of what the spreadsheet cannot keep.
 */
import { XlsxImportError } from '../grid/xlsx-import.js';
import { getChild, getChildren, parseXmlTree } from '../ooxml/xml-tree.js';
import { parseRect } from './address.js';
import type { WarWorkbook } from './model.js';
import type { CellContext, SharedString } from './xlsx/cells-read.js';
import {
  createReadError,
  openPackage,
  readRichText,
  readSheetList,
  reportParts,
  type XlsxPackage,
} from './xlsx/package-read.js';
import { createReport, type WarXlsxUnsupported } from './xlsx/report.js';
import { readSheet, type SheetSource } from './xlsx/sheet-read.js';
import { createListReader } from './xlsx/lists-read.js';
import { readStyles } from './xlsx/styles-read.js';
import { readThemeColors } from './xlsx/theme-colors.js';

export type { WarXlsxFeature, WarXlsxUnsupported } from './xlsx/report.js';

export interface ImportLimits {
  readonly maxBytes: number;
  readonly maxCells: number;
}

export interface XlsxReading {
  readonly workbook: WarWorkbook;
  readonly unsupported: readonly WarXlsxUnsupported[];
}

const WORKBOOK = 'xl/workbook.xml';

function readStrings(xml: string | undefined): SharedString[] {
  if (!xml) return [];
  return getChildren(parseXmlTree(xml, createReadError), 'si').map(
    readRichText,
  );
}

/** Comments of a sheet by cell address. */
function readNotes(pack: XlsxPackage, path: string): Map<string, string> {
  const notes = new Map<string, string>();
  for (const { type, target } of pack.relationships(path).values()) {
    if (!type.endsWith('/comments')) continue;
    const xml = pack.text(target);
    if (!xml) continue;
    const root = parseXmlTree(xml, createReadError);
    for (const node of getChildren(getChild(root, 'commentList'), 'comment')) {
      const text = getChild(node, 'text');
      if (node.attributes['ref'] && text)
        notes.set(node.attributes['ref'], readRichText(text).text);
    }
  }
  return notes;
}

function openParts(pack: XlsxPackage) {
  const rels = [...pack.relationships(WORKBOOK).values()];
  const part = (kind: string, fallback: string) =>
    pack.text(rels.find((r) => r.type.endsWith(kind))?.target ?? fallback);
  const theme = readThemeColors(
    part('/theme', 'xl/theme/theme1.xml'),
    createReadError,
  );
  return {
    strings: readStrings(part('/sharedStrings', 'xl/sharedStrings.xml')),
    styles: readStyles(
      part('/styles', 'xl/styles.xml'),
      theme,
      createReadError,
    ),
  };
}

/** Reads a file within the limits; it throws beyond them or when it is broken. */
export function readXlsx(bytes: Uint8Array, limits: ImportLimits): XlsxReading {
  if (bytes.length > limits.maxBytes)
    throw new XlsxImportError('The file is too large.', 'too-large');
  const pack = openPackage(bytes, limits.maxBytes);
  const report = createReport();
  reportParts(pack, report);
  const list = readSheetList(pack, WORKBOOK, report);
  const { strings, styles } = openParts(pack);
  const budget = { left: limits.maxCells };
  const listOf = createListReader(pack, list.sheets, strings);
  let activeSheet = 0;
  const sheets = list.sheets.map((entry, index) => {
    const xml = pack.text(entry.path);
    if (!xml) throw createReadError(`The sheet ${entry.name} is missing.`);
    const context: CellContext = {
      sheet: entry.name,
      styles,
      strings,
      report,
      uses1904: list.uses1904,
      shared: new Map(),
    };
    const source: SheetSource = {
      xml,
      budget,
      maxCells: limits.maxCells,
      notes: readNotes(pack, entry.path),
      listOf: (formula) => listOf(formula, entry.name),
    };
    const read = readSheet(entry.name, source, context);
    if (read.active) activeSheet = index;
    return read.sheet;
  });
  for (const rule of sheets.flatMap((s) => s.merges ?? []))
    if (!parseRect(rule)) throw createReadError('A merged range is invalid.');
  return {
    workbook: { sheets, activeSheet },
    unsupported: report.list(),
  };
}

/** The workbook alone. */
export const xlsxToWorkbook = (
  bytes: Uint8Array,
  limits: ImportLimits,
): WarWorkbook => readXlsx(bytes, limits).workbook;
