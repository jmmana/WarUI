/** An XLSX file of the whole workbook, built with the shared XLSX writer parts. */
import type { Scalar } from '../grid/sheet-functions.js';
import { isSheetError } from '../grid/sheet-errors.js';
import {
  createWorkbookContext,
  packageXlsx,
  sheetNamespace,
  xmlEscape,
  xmlHeader,
  type XlsxSheetBundle,
} from '../grid/xlsx-parts.js';
import type { XlsxCellStyle } from '../grid/xlsx-styles.js';
import {
  formatAddress,
  indexToColumnLetters,
  keyColumn,
  keyRow,
} from './address.js';
import type { BookState, SheetState, WarCellStyle } from './model.js';

type Register = (style: XlsxCellStyle) => number;

const newer =
  /(?<![\p{L}\p{N}_.])(XLOOKUP|IFS|IFNA|TEXTJOIN|MAXIFS|MINIFS|XOR)\(/gu;

function numberFormat(s: WarCellStyle): string | undefined {
  const format = s.format ?? 'general';
  const digits = s.decimals ?? (format === 'percent' ? 0 : 2);
  const tail = digits > 0 ? `.${'0'.repeat(Math.min(digits, 15))}` : '';
  if (format === 'date') return 'yyyy-mm-dd';
  if (format === 'text') return '@';
  if (format === 'percent') return `0${tail}%`;
  if (format === 'currency')
    return `"${(s.currency ?? '$').replaceAll('"', '')}" #,##0${tail}`;
  if (format === 'number') return `#,##0${tail}`;
  return s.decimals === undefined ? undefined : `0${tail}`;
}

function xlsxStyle(s: WarCellStyle): XlsxCellStyle {
  const code = numberFormat(s);
  const thin = { style: 'thin' } as const;
  const side = (letter: string) =>
    s.border?.includes(letter) ? thin : undefined;
  return {
    ...((s.bold || s.italic || s.color) && {
      font: { bold: s.bold, italic: s.italic, color: s.color },
    }),
    ...(s.background && { fill: { color: s.background } }),
    ...(s.border && {
      border: {
        top: side('t'),
        right: side('r'),
        bottom: side('b'),
        left: side('l'),
      },
    }),
    ...((s.align || s.wrap) && {
      alignment: { horizontal: s.align, wrapText: s.wrap },
    }),
    ...(code && { numberFormat: code }),
  };
}

function cellXml(
  ref: string,
  style: number,
  formula: string | undefined,
  value: Scalar,
): string {
  const at = `<c r="${ref}"${style ? ` s="${style}"` : ''}`;
  const f = formula
    ? `<f>${xmlEscape(formula.slice(1).replace(newer, '_xlfn.$1('))}</f>`
    : '';
  if (typeof value === 'number') return `${at}>${f}<v>${value}</v></c>`;
  if (typeof value === 'boolean')
    return `${at} t="b">${f}<v>${Number(value)}</v></c>`;
  if (isSheetError(value)) {
    const code = value.code === ('#CIRC!' as string) ? '#VALUE!' : value.code;
    return `${at} t="e">${f}<v>${xmlEscape(code)}</v></c>`;
  }
  if (value === null) return f ? `${at}>${f}</c>` : `${at}/>`;
  const text = xmlEscape(value);
  return f
    ? `${at} t="str">${f}<v>${text}</v></c>`
    : `${at} t="inlineStr"><is><t xml:space="preserve">${text}</t></is></c>`;
}

function rowsXml(
  sheet: SheetState,
  value: (sheet: SheetState, key: number) => Scalar,
  style: Register,
): string {
  const rows = new Map<number, number[]>();
  for (const key of [...sheet.cells.keys()].sort((a, b) => a - b)) {
    const row = keyRow(key);
    if (!rows.has(row)) rows.set(row, []);
    rows.get(row)!.push(key);
  }
  const { heights, hiddenRows } = sheet.meta;
  for (const row of [...Object.keys(heights).map(Number), ...hiddenRows])
    if (!rows.has(row)) rows.set(row, []);
  const hidden = new Set(hiddenRows);
  return [...rows.keys()]
    .sort((a, b) => a - b)
    .map((row) => {
      const height = heights[row];
      const cells = rows.get(row)!.map((key) => {
        const cell = sheet.cells.get(key)!;
        return cellXml(
          formatAddress(row, keyColumn(key)),
          cell.s ? style(xlsxStyle(cell.s)) : 0,
          cell.f,
          value(sheet, key),
        );
      });
      return `<row r="${row + 1}"${height ? ` ht="${height * 0.75}" customHeight="1"` : ''}${hidden.has(row) ? ' hidden="1"' : ''}>${cells.join('')}</row>`;
    })
    .join('');
}

function viewXml({ meta }: SheetState): string {
  const { frozenRows: r, frozenColumns: c } = meta;
  if (!r && !c) return '';
  const pane = r && c ? 'bottomRight' : r ? 'bottomLeft' : 'topRight';
  return `<sheetViews><sheetView workbookViewId="0"><pane${c ? ` xSplit="${c}"` : ''}${r ? ` ySplit="${r}"` : ''} topLeftCell="${formatAddress(r, c)}" activePane="${pane}" state="frozen"/></sheetView></sheetViews>`;
}

function columnsXml({ meta }: SheetState): string {
  const hidden = new Set(meta.hiddenColumns);
  const columns = new Set([...Object.keys(meta.widths).map(Number), ...hidden]);
  const xml = [...columns]
    .sort((a, b) => a - b)
    .map(
      (i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${((meta.widths[i] ?? 100) / 7).toFixed(2)}" customWidth="1"${hidden.has(i) ? ' hidden="1"' : ''}/>`,
    )
    .join('');
  return xml ? `<cols>${xml}</cols>` : '';
}

function sheetBundle(
  sheet: SheetState,
  value: (sheet: SheetState, key: number) => Scalar,
  style: Register,
): XlsxSheetBundle {
  const { merges, rows, columns } = sheet.meta;
  const size = `A1:${indexToColumnLetters(columns - 1)}${rows}`;
  const merged = merges.length
    ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${xmlEscape(m)}"/>`).join('')}</mergeCells>`
    : '';
  return {
    name: sheet.name,
    sheetXml: `${xmlHeader}<worksheet xmlns="${sheetNamespace}"><dimension ref="${size}"/>${viewXml(sheet)}${columnsXml(sheet)}<sheetData>${rowsXml(sheet, value, style)}</sheetData>${merged}</worksheet>`,
    rels: [],
    parts: {},
    overrides: [],
  };
}

export function workbookToXlsx(
  book: BookState,
  value: (sheet: SheetState, key: number) => Scalar,
): Uint8Array<ArrayBuffer> {
  const context = createWorkbookContext(() => undefined);
  const style: Register = (s) => context.registry.resolve(s);
  return packageXlsx(
    book.sheets.map((sheet) => sheetBundle(sheet, value, style)),
    context,
    '1900',
  );
}
