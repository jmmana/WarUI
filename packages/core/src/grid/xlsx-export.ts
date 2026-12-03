import type { ColumnDef, GridApi } from './create-grid.js';
import { resolveExportValue, type GridExportOptions } from './csv-export.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';
import { zipStore } from './zip-store.js';

export type XlsxCellType = 'string' | 'number' | 'boolean' | 'date';
export type XlsxWarning =
  'sheet-name' | 'early-date' | 'truncated-string' | 'invalid-type';

export interface XlsxExportOptions extends Omit<GridExportOptions, 'format'> {
  readonly format: 'xlsx';
  readonly xlsx?: {
    readonly sheetName?: string;
    readonly dateSystem?: '1900' | '1904';
  };
}

export interface XlsxExport {
  readonly fileName: string;
  readonly bytes: Uint8Array<ArrayBuffer>;
}

const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const sheetNamespace =
  'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relationshipNamespace =
  'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const packageRelationshipNamespace =
  'http://schemas.openxmlformats.org/package/2006/relationships';
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

function escapeXml(text: string): string {
  return text
    .replace(
      /[\u0000-\u0008\u000B-\u000C\u000E-\u001F\uFFFE\uFFFF]/gu,
      '\uFFFD',
    )
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
    .replaceAll('\r', '&#13;');
}

function coordinate(index: number, row: number): string {
  let prefix = '';
  for (
    let column = index + 1;
    column > 0;
    column = Math.floor((column - 1) / 26)
  ) {
    prefix = String.fromCharCode(65 + ((column - 1) % 26)) + prefix;
  }
  return prefix + String(row);
}

function toCell<TRow extends object>(
  reference: string,
  value: unknown,
  column: ColumnDef<TRow> | undefined,
  options: XlsxExportOptions,
  warn: (code: XlsxWarning) => void,
  row?: TRow,
): string {
  const start = `<c r="${reference}"`;
  if (value === null || value === undefined) return `${start}/>`;
  const type = column?.exportType;
  if (type === 'number' && typeof value === 'string' && value.trim() !== '')
    value = Number(value);
  if (type === 'boolean' && typeof value === 'string') {
    if (value.toLowerCase() === 'true') value = true;
    else if (value.toLowerCase() === 'false') value = false;
  }
  if (
    type === 'date' &&
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}/u.test(value)
  )
    value = new Date(value);

  if (type !== 'string') {
    if (
      typeof value === 'number' &&
      Number.isFinite(value) &&
      (!type || type === 'number')
    )
      return `${start}><v>${value}</v></c>`;
    if (typeof value === 'boolean' && (!type || type === 'boolean'))
      return `${start} t="b"><v>${Number(value)}</v></c>`;
    if (
      value instanceof Date &&
      (!type || type === 'date') &&
      Number.isFinite(value.getTime())
    ) {
      const system1904 = options.xlsx?.dateSystem === '1904';
      const epoch = system1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 31);
      if (value.getTime() >= (system1904 ? epoch : Date.UTC(1900, 0, 1))) {
        const leapOffset =
          !system1904 && value.getTime() >= Date.UTC(1900, 2, 1) ? 1 : 0;
        const serial = (value.getTime() - epoch) / 86_400_000 + leapOffset;
        return `${start} s="1"><v>${serial}</v></c>`;
      }
      warn('early-date');
    } else if (type) {
      warn('invalid-type');
    }
  }
  if (
    (column?.allowFormula ||
      (column && options.allowFormulaColumns?.includes(column.id))) &&
    typeof value === 'string' &&
    value.startsWith('=')
  ) {
    return `${start}><f>${escapeXml(value.slice(1))}</f></c>`;
  }

  const text =
    value instanceof Date
      ? Number.isFinite(value.getTime())
        ? value.toISOString()
        : ''
      : typeof value === 'string'
        ? value
        : typeof value === 'number' ||
            typeof value === 'boolean' ||
            typeof value === 'bigint'
          ? String(value)
          : (JSON.stringify(value) ?? '');
  const protectedText = protectSpreadsheetValue(
    text,
    options,
    row && column ? { row, columnId: column.id, format: 'xlsx' } : undefined,
    'xlsx',
  );
  const sanitized = typeof protectedText === 'string' ? protectedText : text;
  const limited =
    sanitized.length <= 32767
      ? sanitized
      : sanitized.slice(0, 32767).replace(/[\uD800-\uDBFF]$/u, '');
  if (limited !== sanitized) warn('truncated-string');
  return `${start} t="inlineStr"><is><t xml:space="preserve">${escapeXml(limited)}</t></is></c>`;
}

export function createXlsxExport<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'getColumns' | 'getVisibleRows' | 'getCellValue'>,
  options: XlsxExportOptions,
  onError: (columnId: string, error: unknown) => void,
  onWarning: (code: XlsxWarning, columnId?: string) => void,
): XlsxExport {
  const columns = grid
    .getColumns()
    .filter(({ exportable }) => exportable !== false);
  const rows = grid.getVisibleRows();
  const header = options.includeHeader !== false;
  if (rows.length + Number(header) > 1_048_576)
    throw new RangeError('Too many XLSX rows. Use CSV or a streaming export.');
  if (columns.length > 16_384)
    throw new RangeError('Too many XLSX columns. Use CSV.');
  const name = options.xlsx?.sheetName ?? 'Sheet1';
  const sheet =
    [
      ...name
        .replace(/[\[\]:*?/\\]/gu, '_')
        .replace(/^'+|'+$/gu, '')
        .trim(),
    ]
      .slice(0, 31)
      .join('') || 'Sheet1';
  if (sheet !== name) onWarning('sheet-name');
  const records = rows.map((row, index) => {
    const rowNumber = index + 1 + Number(header);
    const cells = columns.map((column, columnIndex) => {
      const reference = coordinate(columnIndex, rowNumber);
      try {
        const value = grid.getCellValue(row, column.id);
        const output = resolveExportValue(
          { column, row, value, format: 'xlsx' },
          options.valueMode ?? 'raw',
        );
        return toCell(
          reference,
          output,
          column,
          options,
          (code) => onWarning(code, column.id),
          row,
        );
      } catch (error) {
        onError(column.id, error);
        return `<c r="${reference}"/>`;
      }
    });
    return `<row r="${rowNumber}">${cells.join('')}</row>`;
  });
  if (header) {
    const cells = columns.map((column, index) =>
      toCell(
        coordinate(index, 1),
        column.exportHeader ?? column.header ?? column.id,
        undefined,
        options,
        (code) => onWarning(code, column.id),
      ),
    );
    records.unshift(`<row r="1">${cells.join('')}</row>`);
  }
  const bytes = zipStore({
    '[Content_Types].xml': `${xml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}.worksheet+xml"/></Types>`,
    '_rels/.rels': `${xml}<Relationships xmlns="${packageRelationshipNamespace}"><Relationship Id="rId1" Type="${relationshipNamespace}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${xml}<workbook xmlns="${sheetNamespace}" xmlns:r="${relationshipNamespace}"><workbookPr date1904="${options.xlsx?.dateSystem === '1904' ? 1 : 0}"/><sheets><sheet name="${escapeXml(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${xml}<Relationships xmlns="${packageRelationshipNamespace}"><Relationship Id="rId1" Type="${relationshipNamespace}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${relationshipNamespace}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${xml}<styleSheet xmlns="${sheetNamespace}"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd hh:mm:ss"/></numFmts><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    'xl/worksheets/sheet1.xml': `${xml}<worksheet xmlns="${sheetNamespace}"><sheetData>${records.join('')}</sheetData></worksheet>`,
  });
  const filename = options.fileName?.trim() || 'export';
  return {
    fileName: /\.xlsx$/iu.test(filename) ? filename : `${filename}.xlsx`,
    bytes,
  };
}

export function downloadXlsx(file: XlsxExport): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(
    new Blob([file.bytes], { type: `${mime}.sheet` }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = file.fileName;
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
