/* eslint-disable @typescript-eslint/no-base-to-string */
/** The worksheet and the styles of a workbook. */
import type { ExportTable } from './exportdata-csv.js';
import { formatJsonText } from './exportjsontext.js';
import { getSheetDate, getWallTime } from './exportxlsx-dates.js';
import { getCellLength } from './exportxlsx-widths.js';
import { STEP_ROWS, type WarDataViewSteps } from './exportsteps.js';
import type { WarDataViewOutlineRow } from './exportxlsx-outline.js';

/** Escapes text for XML and drops the characters XML cannot hold. */
export const getXmlText = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

const columnNames: string[] = [];
/** A, B, ... AA: made once per column, not once per cell. */
const getColumnName = (index: number): string =>
  (columnNames[index] ??= createColumnName(index));

const createColumnName = (index: number): string => {
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
};

/** The longest text a cell holds. */
const MAX_TEXT = 32_767;
/** The styles before the column formats: plain, bold, quoted text, date, date and time. */
const BOLD = 1;
const QUOTED = 2;
const DATE = 3;
const DATE_TIME = 4;
const OWN = 5;

/** A sheet name the file accepts: no `[]:*?/\\`, no quote at an end, at most 31 characters. */
export function getSheetName(wanted?: string): string {
  const name = (wanted ?? '')
    .replace(/[[\]:*?/\\]/g, '')
    .slice(0, 31)
    .replace(/^['\s]+|['\s]+$/g, '');
  if (!name) return 'Sheet1';
  return name.toLowerCase() === 'history' ? `${name}_` : name;
}

/** The style sheet for the column formats of one table. */
export function formatStyles(formats: string[]): string {
  const custom = formats
    .map(
      (code, i) =>
        `<numFmt numFmtId="${164 + i}" formatCode="${getXmlText(code)}"/>`,
    )
    .join('');
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    (custom ? `<numFmts count="${formats.length}">${custom}</numFmts>` : '') +
    `<fonts count="2"><font><sz val="11"/></font><font><b/><sz val="11"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders>` +
    `<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="${OWN + formats.length}"><xf/><xf fontId="1" applyFont="1"/><xf quotePrefix="1"/><xf numFmtId="14" applyNumberFormat="1"/><xf numFmtId="22" applyNumberFormat="1"/>` +
    `${formats.map((_, i) => `<xf numFmtId="${164 + i}" applyNumberFormat="1"/>`).join('')}</cellXfs></styleSheet>`
  );
}

const getStyleText = (style: number): string => (style ? ` s="${style}"` : '');

interface Sheet {
  isEscaping: boolean;
  warnings: string[];
}

/**
 * `xml:space` only where spaces would be lost: the schema does not declare it,
 * so only a cell with a space or a break at an end has it. Breaks inside a text are kept without it.
 */
const formatText = (text: string): string =>
  `<t${/^\s|\s$/.test(text) ? ' xml:space="preserve"' : ''}>${getXmlText(text)}</t>`;

/** A text cell, cut to what a cell holds, and marked when it looks like a formula. */
function formatTextCell(
  sheet: Sheet,
  text: string,
  ref: string,
  style: number,
): string {
  const isFormula = sheet.isEscaping && /^[=+\-@\t\r]/.test(text);
  if (text.length > MAX_TEXT) {
    const message = `text longer than ${MAX_TEXT} characters was cut`;
    if (!sheet.warnings.includes(message)) sheet.warnings.push(message);
  }
  const used = isFormula && style !== BOLD ? QUOTED : style;
  return `<c r="${ref}" t="inlineStr"${getStyleText(used)}><is>${formatText(text.slice(0, MAX_TEXT))}</is></c>`;
}

/** One cell with the type of its value. */
function formatCellXml(
  sheet: Sheet,
  value: unknown,
  ref: string,
  style: number,
  timeZone?: string,
): string {
  if (typeof value === 'number' && Number.isFinite(value))
    return `<c r="${ref}"${getStyleText(style)}><v>${value}</v></c>`;
  if (typeof value === 'boolean')
    return `<c r="${ref}" t="b"${getStyleText(style)}><v>${value ? 1 : 0}</v></c>`;
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    const day = getSheetDate(getWallTime(value, timeZone));
    if (typeof day === 'string') return formatTextCell(sheet, day, ref, style);
    const used = style || (Number.isInteger(day) ? DATE : DATE_TIME);
    return `<c r="${ref}"${getStyleText(used)}><v>${day}</v></c>`;
  }
  const text =
    typeof value === 'object' ? formatJsonText(value).content : String(value);
  return formatTextCell(sheet, text, ref, style);
}

/** `<cols>`, each as wide as the longest text its cells show, up to 60. */
function* formatWidths(
  table: ExportTable,
  rows: WarDataViewOutlineRow[],
): WarDataViewSteps<string> {
  const widths = table.headers.map((header) => String(header).length);
  for (let r = 0; r < rows.length; r++) {
    for (let i = 0; i < widths.length; i++)
      widths[i] = Math.max(
        widths[i]!,
        getCellLength(
          rows[r]!.cells[i],
          table.columns[i]?.excelFormat,
          table.timeZones?.[i],
        ),
      );
    if (r % STEP_ROWS === STEP_ROWS - 1) yield;
  }
  return `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(60, w + 2)}" customWidth="1"/>`).join('')}</cols>`;
}

/** The deepest outline level, which spreadsheets need to show the fold buttons. */
function formatOutlineDepth(rows: WarDataViewOutlineRow[]): string {
  const depth = rows.reduce((most, row) => Math.max(most, row.level), 0);
  return depth
    ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${depth}"/>`
    : '';
}

/**
 * The head, the rows and the end as bytes. Each block of rows is encoded at once: its texts die young,
 * which keeps the collector's pauses short.
 */
function* createSheetPieces(
  head: string,
  rows: WarDataViewOutlineRow[],
  format: (row: WarDataViewOutlineRow, index: number) => string,
): WarDataViewSteps<Uint8Array[]> {
  const encoder = new TextEncoder();
  const pieces = [encoder.encode(head)];
  let block = '';
  for (let index = 0; index < rows.length; index++) {
    block += format(rows[index]!, index);
    if (index % STEP_ROWS !== STEP_ROWS - 1) continue;
    pieces.push(encoder.encode(block));
    block = '';
    yield;
  }
  pieces.push(encoder.encode(`${block}</sheetData></worksheet>`));
  return pieces;
}

/** The worksheet in pieces: the header row, then the rows with their outline levels. */
export function* formatSheet(
  table: ExportTable,
  rows: WarDataViewOutlineRow[],
  formats: string[],
  warnings: string[],
): WarDataViewSteps<Uint8Array[]> {
  const options = table.options.xlsxOptions ?? {};
  const sheet: Sheet = {
    isEscaping: options.escapeFormulas !== false,
    warnings,
  };
  const styles = table.columns.map(({ excelFormat }) =>
    excelFormat ? formats.indexOf(excelFormat) + OWN : 0,
  );
  const rowXml = (
    { cells, level, isGroup }: WarDataViewOutlineRow,
    r: number,
    isHeader = false,
  ): string =>
    `<row r="${r}"${level ? ` outlineLevel="${level}"` : ''}>${cells
      .map((value, i) =>
        formatCellXml(
          sheet,
          value,
          `${getColumnName(i)}${r}`,
          isHeader || isGroup ? BOLD : (styles[i] ?? 0),
          table.timeZones?.[i],
        ),
      )
      .join('')}</row>`;
  const isOutlined = rows.some((row) => row.isGroup);
  const widths = options.autoWidth ? yield* formatWidths(table, rows) : '';
  const head =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    (isOutlined ? `<sheetPr><outlinePr summaryBelow="0"/></sheetPr>` : '') +
    (options.freezeHeader
      ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      : '') +
    formatOutlineDepth(rows) +
    widths +
    `<sheetData>${rowXml({ cells: table.headers, level: 0 }, 1, true)}`;
  return yield* createSheetPieces(head, rows, (row, index) =>
    rowXml(row, index + 2),
  );
}
