import type { ColumnDef, GridApi } from './create-grid.js';
import {
  resolveColumns,
  resolveExportValue,
  type GridExportOptions,
} from './csv-export.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';
import { zipStore } from './zip-store.js';
import { buildHeaderMatrix } from './export-headers.js';
import {
  buildExportRows,
  usesRowModel,
  type ExportAggregateValue,
  type ExportRecord,
  type ExportRowGrid,
} from './export-rows.js';
import {
  computeColumnWidth,
  createStyleRegistry,
  xlsxHeaderPresets,
  type XlsxAutoWidth,
  type XlsxCellStyle,
  type XlsxHeaderPreset,
  type XlsxStyleWarning,
} from './xlsx-styles.js';

export type XlsxCellType = 'string' | 'number' | 'boolean' | 'date';
export type XlsxWarning =
  | 'sheet-name'
  | 'early-date'
  | 'truncated-string'
  | 'invalid-type'
  | XlsxStyleWarning
  | 'formula-fallback'
  | 'formula-type';

export interface XlsxCellStyleContext {
  readonly row: object;
  readonly column: { readonly id: string; readonly header?: string };
  readonly value: unknown;
}

export interface XlsxExportOptions extends Omit<GridExportOptions, 'format'> {
  readonly format: 'xlsx';
  readonly xlsx?: {
    readonly sheetName?: string;
    readonly dateSystem?: '1900' | '1904';
    /** A style object or a preset name: `bold`, `accent` or `subtle`. */
    readonly headerStyle?: XlsxCellStyle | XlsxHeaderPreset;
    readonly autoWidth?: boolean | XlsxAutoWidth;
    /** Splits the pane below the last header row. */
    readonly freezeHeader?: boolean;
    readonly wrapText?: boolean;
    /** Writes outline levels for group rows. */
    readonly outline?: boolean;
    /** Writes live formulas, with cached values, in subtotal and total cells. */
    readonly totalsAsFormulas?: boolean;
  };
  /** Mirrors grid conditional formatting: returns a style per cell. */
  readonly exportCellStyle?: (
    context: XlsxCellStyleContext,
  ) => XlsxCellStyle | undefined;
}

export interface XlsxExport {
  readonly fileName: string;
  readonly bytes: Uint8Array<ArrayBuffer>;
}

export const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
export const sheetNamespace =
  'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
export const relationshipNamespace =
  'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
export const packageRelationshipNamespace =
  'http://schemas.openxmlformats.org/package/2006/relationships';
export const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

export function escapeXml(text: string): string {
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

export function coordinate(index: number, row: number): string {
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

export function toCell<TRow extends object>(
  reference: string,
  value: unknown,
  column: ColumnDef<TRow> | undefined,
  options: XlsxExportOptions,
  warn: (code: XlsxWarning) => void,
  row?: TRow,
  styleOf: (isDate: boolean) => number = (isDate) => (isDate ? 1 : 0),
): string {
  const plain = styleOf(false);
  const start = `<c r="${reference}"${plain > 0 ? ` s="${plain}"` : ''}`;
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
        return `<c r="${reference}" s="${styleOf(true)}"><v>${serial}</v></c>`;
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

function displayText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return 'yyyy-mm-dd hh:mm:ss';
  if (typeof value === 'object') return JSON.stringify(value) ?? '';
  return typeof value === 'string'
    ? value
    : typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
      ? String(value)
      : '';
}

const formulaFunctions = {
  sum: { plain: 'SUM', subtotal: 9 },
  avg: { plain: 'AVERAGE', subtotal: 1 },
  min: { plain: 'MIN', subtotal: 5 },
  max: { plain: 'MAX', subtotal: 4 },
  count: { plain: 'COUNT', subtotal: 2 },
} as const;

type XlsxGrid<TRow extends object> = ExportRowGrid<TRow> &
  Pick<GridApi<TRow>, 'getVisibleRows'>;

export function createXlsxExport<TRow extends object>(
  grid: XlsxGrid<TRow>,
  options: XlsxExportOptions,
  onError: (columnId: string, error: unknown) => void,
  onWarning: (code: XlsxWarning, columnId?: string) => void,
  scopedRows?: readonly TRow[],
): XlsxExport {
  const exportColumns = resolveColumns(grid.getColumns(), options);
  const rows = scopedRows ?? grid.getVisibleRows();
  const header = options.includeHeader !== false;
  const model = usesRowModel(options)
    ? buildExportRows(grid, rows, exportColumns, options)
    : undefined;
  const columns = model?.columns ?? exportColumns;
  const records: readonly ExportRecord<TRow>[] =
    model?.records ??
    rows.map((row) => ({ kind: 'leaf' as const, level: 0, row }));
  const label = (column: ColumnDef<TRow>) =>
    column.exportHeader ?? column.header ?? column.id;
  const matrix = header
    ? buildHeaderMatrix(
        columns.map((column) => ({ id: column.id, label: label(column) })),
        options,
        true,
      )
    : undefined;
  const headerRows = matrix?.rows.length ?? 0;
  if (records.length + headerRows > 1_048_576)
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

  const registry = createStyleRegistry((code) => onWarning(code));
  const wrapText = options.xlsx?.wrapText === true;
  const outline = options.xlsx?.outline === true && model !== undefined;
  const widths = columns.map(() => [] as string[]);
  const emphasis: XlsxCellStyle = { font: { bold: true } };

  const cellStyle = (
    column: ColumnDef<TRow>,
    extra: XlsxCellStyle | undefined,
    isDate: boolean,
  ): number => {
    const numberFormat =
      column.exportNumberFormat ??
      extra?.numberFormat ??
      (isDate ? 'yyyy-mm-dd hh:mm:ss' : undefined);
    const merged: XlsxCellStyle = {
      ...extra,
      ...(numberFormat !== undefined && { numberFormat }),
      ...((wrapText || extra?.alignment) && {
        alignment: {
          ...(wrapText && { wrapText: true }),
          ...extra?.alignment,
        },
      }),
    };
    const hasStyle =
      numberFormat !== undefined ||
      merged.font ||
      merged.fill ||
      merged.border ||
      merged.alignment;
    return hasStyle ? registry.resolve(merged) : 0;
  };

  const rowNumberOf = (index: number) => headerRows + index + 1;
  const sheetRows: string[] = [];
  const total = records.length;
  const autoWidth = options.xlsx?.autoWidth;
  const track = (index: number, text: string) => {
    if (autoWidth) widths[index]?.push(text);
  };
  const letter = (index: number) => coordinate(index, 0).slice(0, -1);

  records.forEach((record, recordIndex) => {
    options.signal?.throwIfAborted();
    options.progress?.(recordIndex + 1, total);
    const rowNumber = rowNumberOf(recordIndex);
    const attributes =
      outline && record.level > 0 ? ` outlineLevel="${record.level}"` : '';
    const cells: string[] = [];
    columns.forEach((column, columnIndex) => {
      const reference = coordinate(columnIndex, rowNumber);
      if (record.kind === 'leaf' && record.row !== undefined) {
        try {
          const row = record.row;
          const value = grid.getCellValue(row, column.id);
          const output = resolveExportValue(
            { column, row, value, format: 'xlsx' },
            options.valueMode ?? 'raw',
          );
          const extra = options.exportCellStyle?.({
            row,
            column,
            value: output,
          });
          track(columnIndex, displayText(output));
          cells.push(
            toCell(
              reference,
              output,
              column,
              options,
              (code) => onWarning(code, column.id),
              row,
              (isDate) => cellStyle(column, extra, isDate),
            ),
          );
        } catch (error) {
          onError(column.id, error);
          cells.push(`<c r="${reference}"/>`);
        }
        return;
      }
      // Group header, subtotal and total rows: a text label, then aggregates.
      const bold = registry.resolve(emphasis);
      if (columnIndex === 0 && record.label !== undefined) {
        track(columnIndex, record.label);
        cells.push(
          `<c r="${reference}" s="${bold}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(
            record.label,
          )}</t></is></c>`,
        );
        return;
      }
      const aggregate = record.aggregates?.get(column.id);
      if (!aggregate) {
        cells.push(`<c r="${reference}"${bold ? ` s="${bold}"` : ''}/>`);
        return;
      }
      const style = registry.resolve({
        ...emphasis,
        ...(column.exportNumberFormat !== undefined && {
          numberFormat: column.exportNumberFormat,
        }),
      });
      track(columnIndex, displayText(aggregate.value));
      cells.push(
        aggregateCell(
          reference,
          style,
          aggregate,
          column,
          record,
          columnIndex,
        ),
      );
    });
    sheetRows.push(`<row r="${rowNumber}"${attributes}>${cells.join('')}</row>`);
  });

  function aggregateCell(
    reference: string,
    style: number,
    aggregate: ExportAggregateValue,
    column: ColumnDef<TRow>,
    record: ExportRecord<TRow>,
    columnIndex: number,
  ): string {
    const start = `<c r="${reference}" s="${style}"`;
    const value = aggregate.value;
    const cached =
      typeof value === 'number' && Number.isFinite(value)
        ? `<v>${value}</v>`
        : '';
    const staticCell = (): string => {
      if (typeof value === 'number' && Number.isFinite(value))
        return `${start}><v>${value}</v></c>`;
      if (typeof value === 'string')
        return `${start} t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
      if (typeof value === 'boolean')
        return `${start} t="b"><v>${Number(value)}</v></c>`;
      return `${start}/>`;
    };
    if (!options.xlsx?.totalsAsFormulas) return staticCell();
    const fallback = (code: 'formula-fallback' | 'formula-type'): string => {
      onWarning(code, column.id);
      return options.formulaFallback === 'blank'
        ? `${start}/>`
        : staticCell();
    };
    if (column.exportType === 'string') return fallback('formula-type');
    if (!record.span) return fallback('formula-fallback');
    const first = rowNumberOf(record.span.first);
    const last = rowNumberOf(record.span.last);
    const col = letter(columnIndex);
    const range = `${col}${first}:${col}${last}`;
    if (column.exportFormula) {
      const custom = column.exportFormula({
        range,
        column: col,
        firstRow: first,
        lastRow: last,
        kind: record.kind === 'total' ? 'total' : 'subtotal',
        nested: record.nested === true,
      });
      if (custom === undefined) return fallback('formula-fallback');
      return `${start}><f>${escapeXml(custom.replace(/^=/u, ''))}</f>${cached}</c>`;
    }
    if (aggregate.aggregate === 'custom')
      return fallback('formula-fallback');
    const mapping = formulaFunctions[aggregate.aggregate];
    const formula = record.nested
      ? `SUBTOTAL(${mapping.subtotal},${range})`
      : `${mapping.plain}(${range})`;
    return `${start}><f>${formula}</f>${cached}</c>`;
  }

  if (matrix) {
    const headerStyleOption = options.xlsx?.headerStyle;
    const headerStyle =
      typeof headerStyleOption === 'string'
        ? xlsxHeaderPresets[headerStyleOption]
        : headerStyleOption;
    const styleId = registry.resolve(headerStyle);
    const headerXml = matrix.rows.map((labels, rowIndex) => {
      const cells = labels.map((text, index) => {
        const reference = coordinate(index, rowIndex + 1);
        if (text === '') {
          return `<c r="${reference}"${styleId ? ` s="${styleId}"` : ''}/>`;
        }
        if (rowIndex === matrix.rows.length - 1 || matrix.mode !== 'merge')
          track(index, text);
        const cell = toCell(
          reference,
          text,
          undefined,
          options,
          (code) => onWarning(code, columns[index]?.id),
          undefined,
          () => styleId,
        );
        return cell;
      });
      return `<row r="${rowIndex + 1}">${cells.join('')}</row>`;
    });
    sheetRows.unshift(...headerXml);
  }

  const columnWidths = columns.map((column, index) => {
    if (column.exportWidth !== undefined && column.exportWidth > 0)
      return Math.min(255, column.exportWidth);
    if (!autoWidth) return undefined;
    return computeColumnWidth(
      widths[index] ?? [],
      typeof autoWidth === 'object' ? autoWidth : {},
    );
  });
  const cols = columnWidths.some((width) => width !== undefined)
    ? `<cols>${columnWidths
        .map((width, index) =>
          width === undefined
            ? ''
            : `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`,
        )
        .join('')}</cols>`
    : '';
  const freeze =
    options.xlsx?.freezeHeader && headerRows > 0
      ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${headerRows}" topLeftCell="A${headerRows + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${headerRows + 1}" sqref="A${headerRows + 1}"/></sheetView></sheetViews>`
      : '';
  const maxLevel = outline ? Math.max(0, ...records.map((r) => r.level)) : 0;
  const sheetFormat =
    maxLevel > 0
      ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${maxLevel}"/>`
      : '';
  const sheetPr = maxLevel > 0 ? '<sheetPr><outlinePr summaryBelow="1"/></sheetPr>' : '';
  const merges = (matrix?.merges ?? []).map(
    (merge) =>
      `<mergeCell ref="${coordinate(merge.firstColumn, merge.firstRow + 1)}:${coordinate(merge.lastColumn, merge.lastRow + 1)}"/>`,
  );
  const mergeXml = merges.length
    ? `<mergeCells count="${merges.length}">${merges.join('')}</mergeCells>`
    : '';
  const bytes = zipStore({
    '[Content_Types].xml': `${xml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}.worksheet+xml"/></Types>`,
    '_rels/.rels': `${xml}<Relationships xmlns="${packageRelationshipNamespace}"><Relationship Id="rId1" Type="${relationshipNamespace}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${xml}<workbook xmlns="${sheetNamespace}" xmlns:r="${relationshipNamespace}"><workbookPr date1904="${options.xlsx?.dateSystem === '1904' ? 1 : 0}"/><sheets><sheet name="${escapeXml(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${xml}<Relationships xmlns="${packageRelationshipNamespace}"><Relationship Id="rId1" Type="${relationshipNamespace}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${relationshipNamespace}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${xml}${registry.toXml(sheetNamespace)}`,
    'xl/worksheets/sheet1.xml': `${xml}<worksheet xmlns="${sheetNamespace}">${sheetPr}${freeze}${sheetFormat}${cols}<sheetData>${sheetRows.join('')}</sheetData>${mergeXml}</worksheet>`,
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
