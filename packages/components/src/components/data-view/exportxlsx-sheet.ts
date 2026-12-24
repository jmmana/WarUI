/* eslint-disable @typescript-eslint/no-base-to-string */
/** The worksheet and the styles of a workbook. */
import type { ExportTable } from './exportdata-csv.js';
import { formatJsonText } from './exportjsontext.js';
import type { WarDataViewOutlineRow } from './exportxlsx-outline.js';

/** Escapes text for XML and drops the characters XML cannot hold. */
export const getXmlText = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

const getColumnName = (index: number): string => {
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
/** 1 March 1900: before it, spreadsheets count the days one off. */
const FIRST_DATE = Date.UTC(1900, 2, 1);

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
  const custom = formats.map((code, i) => `<numFmt numFmtId="${164 + i}" formatCode="${getXmlText(code)}"/>`).join('');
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

/** A text cell, cut to what a cell holds, and marked when it looks like a formula. */
function formatTextCell(sheet: Sheet, text: string, ref: string, style: number): string {
  const isFormula = sheet.isEscaping && /^[=+\-@\t\r]/.test(text);
  if (text.length > MAX_TEXT) {
    const message = `text longer than ${MAX_TEXT} characters was cut`;
    if (!sheet.warnings.includes(message)) sheet.warnings.push(message);
  }
  const used = isFormula && style !== BOLD ? QUOTED : style;
  return `<c r="${ref}" t="inlineStr"${getStyleText(used)}><is><t xml:space="preserve">${getXmlText(text.slice(0, MAX_TEXT))}</t></is></c>`;
}

/** One cell with the type of its value. */
function formatCellXml(sheet: Sheet, value: unknown, ref: string, style: number): string {
  if (typeof value === 'number' && Number.isFinite(value))
    return `<c r="${ref}"${getStyleText(style)}><v>${value}</v></c>`;
  if (typeof value === 'boolean')
    return `<c r="${ref}" t="b"${getStyleText(style)}><v>${value ? 1 : 0}</v></c>`;
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    const time = value.getTime();
    if (Number.isNaN(time)) return '';
    if (time < FIRST_DATE) return formatTextCell(sheet, value.toISOString(), ref, style);
    const days = time / 86_400_000 + 25_569;
    const used = style || (Number.isInteger(days) ? DATE : DATE_TIME);
    return `<c r="${ref}"${getStyleText(used)}><v>${days}</v></c>`;
  }
  const text = typeof value === 'object' ? formatJsonText(value).content : String(value);
  return formatTextCell(sheet, text, ref, style);
}

function formatWidths(table: ExportTable): string {
  const widths = table.headers.map((header, i) =>
    Math.min(60, table.rows.reduce((most, row) => Math.max(most, String(row[i] ?? '').length), String(header).length) + 2),
  );
  return `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`;
}

/** The worksheet: the header row, then the rows with their outline levels. */
export function formatSheet(
  table: ExportTable,
  rows: WarDataViewOutlineRow[],
  formats: string[],
  warnings: string[],
): string {
  const options = table.options.xlsxOptions ?? {};
  const sheet: Sheet = { isEscaping: options.escapeFormulas !== false, warnings };
  const styles = table.columns.map(({ excelFormat }) => (excelFormat ? formats.indexOf(excelFormat) + OWN : 0));
  const rowXml = ({ cells, level, isGroup }: WarDataViewOutlineRow, r: number, isHeader = false): string =>
    `<row r="${r}"${level ? ` outlineLevel="${level}"` : ''}>${cells
      .map((value, i) =>
        formatCellXml(sheet, value, `${getColumnName(i)}${r}`, isHeader || isGroup ? BOLD : (styles[i] ?? 0)),
      )
      .join('')}</row>`;
  const isOutlined = rows.some((row) => row.isGroup);
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    (isOutlined ? `<sheetPr><outlinePr summaryBelow="0"/></sheetPr>` : '') +
    (options.freezeHeader
      ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      : '') +
    (options.autoWidth ? formatWidths(table) : '') +
    `<sheetData>${rowXml({ cells: table.headers, level: 0 }, 1, true)}${rows.map((row, i) => rowXml(row, i + 2)).join('')}</sheetData></worksheet>`
  );
}
