import type { ColumnDef, GridApi } from './create-grid.js';
import {
  resolveColumns,
  resolveExportValue,
  type GridExportOptions,
} from './csv-export.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';
import { crc32 } from './zip-store.js';
import { inspectGridUrl } from './link-column.js';
import {
  drawingXml,
  resolveImage,
  type DrawingAnchor,
  type XlsxDetail,
  type XlsxDetailsOptions,
} from './xlsx-images.js';
import {
  pageSetupXml,
  cleanSheetName,
  cleanTableName,
  columnLetters,
  commentsXml,
  createWorkbookContext,
  mime as partsMime,
  notesDrawingXml,
  packageXlsx,
  relationshipNamespace as partsRelationshipNamespace,
  sheetProtectionXml,
  tableXml,
  xmlEscape,
  type ExportBanner,
  type ExportBannerItem,
  type SheetRel,
  type XlsxAutoFilterOptions,
  type XlsxHookContext,
  type XlsxNotesOptions,
  type XlsxPageSetup,
  type XlsxProtectionOptions,
  type XlsxSheetBundle,
  type XlsxTableOptions,
  type XlsxWorkbookContext,
} from './xlsx-parts.js';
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
  | 'formula-type'
  | 'table-name'
  | 'table-merge'
  | 'table-empty'
  | 'table-grouped'
  | 'table-header'
  | 'link-blocked'
  | 'filter-skipped'
  | 'protection-unresolved'
  | 'hook-failed'
  | 'image-failed'
  | 'details-unsupported';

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
    /** GRID-A20-F30: write the data as a native Excel table. */
    readonly asTable?: boolean | XlsxTableOptions;
    /** GRID-A20-F51: filter buttons on the last header row (the table's own filters win). */
    readonly autoFilter?: boolean | XlsxAutoFilterOptions;
    /** GRID-A20-F34 */
    readonly protection?: XlsxProtectionOptions;
    /** GRID-A20-F35: master-detail export. */
    readonly details?: XlsxDetailsOptions;
    /** GRID-A20-F29: native print settings. */
    readonly pageSetup?: XlsxPageSetup;
    /** GRID-A20-F36 */
    readonly notes?: XlsxNotesOptions;
    /** GRID-A20-F33: base URL that resolves relative links; without it they are skipped. */
    readonly linkBase?: string;
    /** GRID-A20-F45: synchronous hooks around the row writing. */
    readonly beforeRows?: (context: XlsxHookContext) => void;
    readonly afterRows?: (context: XlsxHookContext) => void;
  };
  /** GRID-A20-F39: report title and note rows above and below the data. */
  readonly exportBanner?: ExportBanner;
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
  const context = createWorkbookContext((code) => onWarning(code));
  const bundle = buildXlsxSheet(grid, options, onError, onWarning, scopedRows, context);
  const filename = options.fileName?.trim() || 'export';
  return {
    fileName: /\.xlsx$/iu.test(filename) ? filename : `${filename}.xlsx`,
    bytes: packageXlsx([bundle], context, options.xlsx?.dateSystem ?? '1900'),
  };
}

/** One worksheet and its parts; `createXlsxExport` and `exportWorkbook` package the bundles. */
export function buildXlsxSheet<TRow extends object>(
  grid: XlsxGrid<TRow>,
  options: XlsxExportOptions,
  onError: (columnId: string, error: unknown) => void,
  onWarning: (code: XlsxWarning, columnId?: string) => void,
  scopedRows: readonly TRow[] | undefined,
  context: XlsxWorkbookContext,
): XlsxSheetBundle {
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
  const { name: sheet, changed: renamed } = cleanSheetName(
    options.xlsx?.sheetName ?? 'Sheet1',
    context.sheetNames,
  );
  if (renamed) onWarning('sheet-name');
  const sheetIndex = context.sheetCount++;

  const registry = context.registry;
  const wrapText = options.xlsx?.wrapText === true;
  const outline = options.xlsx?.outline === true && model !== undefined;
  const widths = columns.map(() => [] as string[]);
  const emphasis: XlsxCellStyle = { font: { bold: true } };

  // ---- GRID-A20-F39 banner rows, F30 table, F51 autofilter, F34, F36, F33 setup
  const bannerItems = (
    list: readonly (ExportBannerItem | string)[] | undefined,
  ): ExportBannerItem[] =>
    (list ?? [])
      .map((item) => (typeof item === 'string' ? { text: item } : item))
      .filter((item) => item.text.trim() !== '');
  const banner = options.exportBanner;
  const topBanner = bannerItems(banner?.top);
  if (banner?.includeFilters) {
    const filters = (banner.describeFilters?.() ?? []).filter((f) => f.trim());
    if (filters.length) topBanner.push({ text: `Filters: ${filters.join('; ')}` });
  }
  const bottomBanner = bannerItems(banner?.bottom);
  const base = topBanner.length;
  const tableOption = options.xlsx?.asTable;
  const tableConfig: XlsxTableOptions | undefined = tableOption
    ? tableOption === true
      ? {}
      : tableOption
    : undefined;
  const autoFilterOption = options.xlsx?.autoFilter;
  const autoFilterConfig: XlsxAutoFilterOptions | undefined = autoFilterOption
    ? autoFilterOption === true
      ? {}
      : autoFilterOption
    : undefined;
  const protection = options.xlsx?.protection;
  const notesConfig = options.xlsx?.notes;
  const rels: SheetRel[] = [];
  const parts: Record<string, string | Uint8Array> = {};
  const overrides: [string, string][] = [];
  const nextRel = () => `rId${rels.length + 1}`;
  const editableColumns = new Set(protection?.editableColumns);
  if (protection?.lockReadOnly && !protection.isEditable && !protection.editableColumns)
    onWarning('protection-unresolved');
  const unlocked = (row: object, columnId: string): boolean =>
    protection?.lockReadOnly === true &&
    (protection.isEditable?.(row, columnId) ?? editableColumns.has(columnId));
  const notes: { ref: string; text: string; author: string; row: number; column: number }[] = [];
  const hyperlinks: string[] = [];
  const numeric: boolean[] = columns.map(() => true);
  const filterCriteria = autoFilterConfig?.applyGridFilters
    ? (autoFilterConfig.filters ?? [])
    : [];
  const equalsFilters = new Map<number, ReadonlySet<string>>();
  for (const criterion of filterCriteria) {
    const index = columns.findIndex((c) => c.id === criterion.columnId);
    if (index < 0 || criterion.kind === 'custom' || !criterion.equals) {
      onWarning('filter-skipped', criterion.columnId);
      continue;
    }
    equalsFilters.set(index, new Set(criterion.equals));
  }
  const hiddenRows = new Set<number>();
  const hookRows: unknown[][] = [];
  // ---- GRID-A20-F35 detail blocks (leaf masters only) and the row each record lands on
  const detailsConfig = options.xlsx?.details as XlsxDetailsOptions<TRow> | undefined;
  const detailBlocks: (XlsxDetail | undefined)[] = records.map(() => undefined);
  if (detailsConfig && model !== undefined) onWarning('details-unsupported');
  else if (detailsConfig)
    records.forEach((record, i) => {
      if (record.kind !== 'leaf' || record.row === undefined) return;
      if (detailsConfig.expandedOnly && detailsConfig.isExpanded && !detailsConfig.isExpanded(record.row)) return;
      const block = detailsConfig.detailExporter(record.row);
      if (block && (block.rows.length || block.headers?.length)) detailBlocks[i] = block;
    });
  const inlineDetails = detailsConfig?.mode === 'inline';
  const positions: number[] = [];
  let cursor = base + headerRows + 1;
  records.forEach((_, i) => {
    positions[i] = cursor;
    const block = detailBlocks[i];
    cursor += 1 + (inlineDetails && block ? block.rows.length + (block.headers ? 1 : 0) : 0);
  });
  const dataFirst = base + headerRows + 1;
  const dataLast = cursor - 1;
  const imageAnchors: DrawingAnchor[] = [];
  const mediaPaths: { relId: string; path: string }[] = [];
  const mediaByData = new Map<string, string>();
  const rowHeights = new Map<number, number>();
  const imageColumnWidth: number[] = columns.map(() => 0);
  const internalLinks: string[] = [];
  const lastColumn = columnLetters(Math.max(0, columns.length - 1));
  const hookContext = (): XlsxHookContext => ({
    workbook: {
      get sheetNames() {
        return [...context.sheetNames];
      },
      addSheet(sheetName, rowsOfValues, hookOptions) {
        const cleaned = cleanSheetName(sheetName, context.sheetNames);
        context.extraSheets.push({
          name: cleaned.name,
          rows: rowsOfValues,
          position: hookOptions?.position ?? 'after',
        });
        return cleaned.name;
      },
      defineName(definedName, reference) {
        context.definedNames.push({ name: definedName, reference });
      },
    },
    sheet: {
      name: sheet,
      appendRow: (values) => void hookRows.push([...values]),
    },
    range: `A${dataFirst}:${lastColumn}${Math.max(dataFirst, dataLast)}`,
  });
  const runHook = (kind: 'beforeRows' | 'afterRows') => {
    const hook = options.xlsx?.[kind];
    if (!hook) return;
    try {
      const result: unknown = hook(hookContext());
      if (result instanceof Promise)
        throw new TypeError('Hooks must be synchronous; await work before exporting.');
    } catch (error) {
      onWarning('hook-failed');
      throw new Error(
        `XLSX ${kind} hook failed: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      );
    }
  };
  runHook('beforeRows');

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
      merged.alignment ||
      merged.protection;
    return hasStyle ? registry.resolve(merged) : 0;
  };

  const rowNumberOf = (index: number) => positions[index] ?? base + headerRows + index + 1;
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
          let output = resolveExportValue(
            { column, row, value, format: 'xlsx' },
            options.valueMode ?? 'raw',
          );
          let extra = options.exportCellStyle?.({
            row,
            column,
            value: output,
          });
          if (typeof output !== 'number') numeric[columnIndex] = false;
          const filter = equalsFilters.get(columnIndex);
          if (filter && !filter.has(displayText(output))) hiddenRows.add(rowNumber);
          if (column.exportLink) {
            const link = linkFor(column.exportLink, row, output, reference);
            if (link !== undefined) {
              output = link;
              extra = { ...extra, font: { underline: true, color: '#0563C1', ...extra?.font } };
            }
          }
          if (protection)
            extra = { ...extra, protection: { locked: !unlocked(row, column.id) } };
          if (notesConfig && notesConfig.include !== false && notesConfig.getNote) {
            const note = notesConfig.getNote({ row, column, rowIndex: recordIndex, value: output });
            if (note) {
              const text = typeof note === 'string' ? note : note.text;
              if (text.trim())
                notes.push({
                  ref: reference,
                  text,
                  author: notesConfig.hideAuthor
                    ? ''
                    : ((typeof note === 'string' ? undefined : note.author) ?? notesConfig.author ?? 'Author'),
                  row: rowNumber - 1,
                  column: columnIndex,
                });
            }
          }
          if (column.exportImage) {
            const image = resolveImage(column.exportImage.src(row), column.exportImage);
            if (image) {
              const mediaKey = `${crc32(image.data)}:${image.data.length}`;
              let path = mediaByData.get(mediaKey);
              if (!path) {
                path = `xl/media/image${++context.mediaCount}.${image.type}`;
                mediaByData.set(mediaKey, path);
                parts[path] = image.data;
                mediaPaths.push({ relId: `rId${mediaPaths.length + 1}`, path });
              }
              imageAnchors.push({
                column: columnIndex,
                row: rowNumber - 1,
                width: image.width,
                height: image.height,
                relId: mediaPaths.find((m) => m.path === path)!.relId,
                alt: column.exportImage.alt?.(row) ?? column.header ?? column.id,
              });
              rowHeights.set(rowNumber, Math.max(rowHeights.get(rowNumber) ?? 0, image.height * 0.75 + 2));
              imageColumnWidth[columnIndex] = Math.max(imageColumnWidth[columnIndex] ?? 0, image.width);
              cells.push(`<c r="${reference}"/>`);
              return;
            }
            if (column.exportImage.src(row)) onWarning('image-failed', column.id);
            output = column.exportImage.src(row) ? '[image]' : '';
          }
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
        ...(protection && {
          protection: {
            locked: true,
            ...(protection.hideFormulas && options.xlsx?.totalsAsFormulas && { hidden: true }),
          },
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
    const height = rowHeights.get(rowNumber);
    const detail = detailBlocks[recordIndex];
    if (detail && detailsConfig?.mode === 'sheets' && cells.length) {
      const wanted = `${detailsConfig.sheetPrefix ?? 'Detail'} ${detail.title ?? rowNumber}`;
      const cleaned = cleanSheetName(wanted, context.sheetNames);
      context.extraSheets.push({
        name: cleaned.name,
        rows: [...(detail.headers ? [detail.headers] : []), ...detail.rows],
        position: 'after',
      });
      internalLinks.push(`<hyperlink ref="A${rowNumber}" location="'${cleaned.name.replaceAll("'", "''")}'!A1" display="${xmlEscape(cleaned.name)}"/>`);
    }
    sheetRows.push(
      `<row r="${rowNumber}"${attributes}${hiddenRows.has(rowNumber) ? ' hidden="1"' : ''}${height ? ` ht="${height}" customHeight="1"` : ''}>${cells.join('')}</row>`,
    );
    if (detail && inlineDetails) {
      let at = rowNumber + 1;
      const emit = (values: readonly unknown[], bold: boolean) => {
        const style = bold ? registry.resolve(emphasis) : 0;
        const detailCells = values.map((value, c) => {
          const ref = coordinate(c + 1, at);
          if (value === null || value === undefined || value === '') return '';
          if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}"${style ? ` s="${style}"` : ''}><v>${value}</v></c>`;
          if (typeof value === 'boolean') return `<c r="${ref}" t="b"><v>${Number(value)}</v></c>`;
          const text = value instanceof Date ? value.toISOString() : typeof value === 'string' ? value : JSON.stringify(value);
          return `<c r="${ref}"${style ? ` s="${style}"` : ''} t="inlineStr"><is><t xml:space="preserve">${xmlEscape(text)}</t></is></c>`;
        });
        sheetRows.push(`<row r="${at}" outlineLevel="1">${detailCells.join('')}</row>`);
        at++;
      };
      if (detail.headers) emit(detail.headers, true);
      for (const detailRow of detail.rows) emit(detailRow, false);
    }
  });

  function linkFor(
    link: NonNullable<ColumnDef<TRow>['exportLink']>,
    row: TRow,
    shown: unknown,
    reference: string,
  ): string | undefined {
    const href = link.href(row);
    if (href === undefined || href === '') return undefined;
    const linkBase = options.xlsx?.linkBase;
    const decision = inspectGridUrl(href, linkBase ?? '', {
      allowRelative: linkBase !== undefined,
    });
    if (!decision.allowed || decision.url.href.length > 2083) {
      onWarning('link-blocked');
      return undefined;
    }
    const id = nextRel();
    rels.push({ id, type: `${partsRelationshipNamespace}/hyperlink`, target: decision.url.href, external: true });
    hyperlinks.push(`<hyperlink ref="${reference}" r:id="${id}"/>`);
    return link.text?.(row) ?? displayText(shown);
  }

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

  // ---- table: header cells must be unique text; merges are not allowed in tables
  const headerLabels: string[][] = matrix ? matrix.rows.map((r) => [...r]) : [];
  let headerMerges = matrix?.merges ?? [];
  let tableOk = tableConfig !== undefined;
  if (tableOk && model !== undefined) {
    tableOk = false;
    onWarning('table-grouped');
  }
  if (tableOk && inlineDetails && detailBlocks.some(Boolean)) {
    tableOk = false;
    onWarning('table-grouped');
  }
  if (tableOk && (!matrix || records.length === 0)) {
    tableOk = false;
    onWarning('table-empty');
  }
  const tableHeaders: string[] = [];
  if (tableOk && matrix) {
    const lastRow = headerLabels[headerLabels.length - 1] ?? [];
    const seen = new Set<string>();
    lastRow.forEach((label, index) => {
      let text = label || `Column${index + 1}`;
      for (let n = 2; seen.has(text.toLowerCase()); n++) {
        text = `${label || `Column${index + 1}`} (${n})`;
      }
      if (text !== label) {
        lastRow[index] = text;
        onWarning('table-header', columns[index]?.id);
      }
      seen.add(text.toLowerCase());
      tableHeaders.push(text);
    });
    if (matrix.merges.length) {
      onWarning('table-merge');
      headerMerges = [];
    }
  }
  if (matrix) {
    const headerStyleOption = options.xlsx?.headerStyle;
    const headerStyle =
      typeof headerStyleOption === 'string'
        ? xlsxHeaderPresets[headerStyleOption]
        : headerStyleOption;
    const styleId = registry.resolve(headerStyle);
    const headerXml = headerLabels.map((labels, rowIndex) => {
      const cells = labels.map((text, index) => {
        const reference = coordinate(index, rowIndex + 1 + base);
        if (text === '') {
          return `<c r="${reference}"${styleId ? ` s="${styleId}"` : ''}/>`;
        }
        if (rowIndex === headerLabels.length - 1 || matrix.mode !== 'merge')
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
      return `<row r="${rowIndex + 1 + base}">${cells.join('')}</row>`;
    });
    sheetRows.unshift(...headerXml);
  }

  const columnWidths = columns.map((column, index) => {
    if (column.exportWidth !== undefined && column.exportWidth > 0)
      return Math.min(255, column.exportWidth);
    if (imageColumnWidth[index]) return Math.round((imageColumnWidth[index] / 7 + 1) * 100) / 100;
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
      ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${base + headerRows}" topLeftCell="A${base + headerRows + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${base + headerRows + 1}" sqref="A${base + headerRows + 1}"/></sheetView></sheetViews>`
      : '';
  const maxLevel = Math.max(
    outline ? Math.max(0, ...records.map((r) => r.level)) : 0,
    inlineDetails && detailBlocks.some(Boolean) ? 1 : 0,
  );
  const sheetFormat =
    maxLevel > 0
      ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${maxLevel}"/>`
      : '';
  const sheetPr = maxLevel > 0 ? '<sheetPr><outlinePr summaryBelow="1"/></sheetPr>' : '';
  const merges = headerMerges.map(
    (merge) =>
      `<mergeCell ref="${coordinate(merge.firstColumn, merge.firstRow + 1 + base)}:${coordinate(merge.lastColumn, merge.lastRow + 1 + base)}"/>`,
  );
  const bannerMerges: string[] = [];
  const bannerRow = (rowNumber: number, item: ExportBannerItem): string => {
    const style = registry.resolve({
      alignment: { wrapText: true, vertical: 'top' },
      ...item.style,
    });
    if (banner?.mergeAcross !== false && columns.length > 1)
      bannerMerges.push(`<mergeCell ref="A${rowNumber}:${lastColumn}${rowNumber}"/>`);
    return `<row r="${rowNumber}"><c r="A${rowNumber}"${style ? ` s="${style}"` : ''} t="inlineStr"><is><t xml:space="preserve">${xmlEscape(item.text)}</t></is></c></row>`;
  };
  const topXml = topBanner.map((item, i) => bannerRow(i + 1, item));
  // Table totals row (SUBTOTAL formulas) comes right after the data.
  const totalsOn = tableOk && tableConfig?.totalsRow === true;
  let nextRow = dataLast + 1;
  let totalsXml = '';
  if (totalsOn) {
    const style = registry.resolve({ ...emphasis, ...(protection && { protection: { locked: true } }) });
    const cells = columns.map((_, index) => {
      const ref = coordinate(index, nextRow);
      if (numeric[index])
        return `<c r="${ref}" s="${style}"><f>SUBTOTAL(109,${columnLetters(index)}${dataFirst}:${columnLetters(index)}${dataLast})</f></c>`;
      return index === 0
        ? `<c r="${ref}" s="${style}" t="inlineStr"><is><t>Total</t></is></c>`
        : `<c r="${ref}" s="${style}"/>`;
    });
    totalsXml = `<row r="${nextRow}">${cells.join('')}</row>`;
    nextRow++;
  }
  const bottomXml = bottomBanner.map((item) => bannerRow(nextRow++, item));
  // afterRows hook: rows appended below everything else
  runHook('afterRows');
  const hookXml = hookRows.map((values) => {
    const rowNumber = nextRow++;
    const cells = values.map((value, index) => {
      const ref = coordinate(index, rowNumber);
      if (value === null || value === undefined || value === '') return '';
      if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}"><v>${value}</v></c>`;
      if (typeof value === 'boolean') return `<c r="${ref}" t="b"><v>${Number(value)}</v></c>`;
      const text = value instanceof Date ? value.toISOString() : typeof value === 'string' ? value : JSON.stringify(value);
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(text)}</t></is></c>`;
    });
    return `<row r="${rowNumber}">${cells.join('')}</row>`;
  });
  const allMerges = [...merges, ...bannerMerges];
  const mergeXml = allMerges.length
    ? `<mergeCells count="${allMerges.length}">${allMerges.join('')}</mergeCells>`
    : '';
  const headerLast = base + headerRows;
  const dataEnd = totalsOn ? dataLast + 1 : dataLast;
  let filterRange: string | undefined;
  let tail = '';
  const sheetProtectionPart = protection ? sheetProtectionXml(protection) : '';
  let autoFilterXml = '';
  if (tableOk && matrix) {
    const id = ++context.tableCount;
    const wanted = cleanTableName(tableConfig?.name, `Table${id}`);
    let tableName = wanted;
    for (let n = 2; context.tableNames.has(tableName.toLowerCase()); n++) tableName = `${wanted}_${n}`;
    if (tableName !== tableConfig?.name) onWarning('table-name');
    context.tableNames.add(tableName.toLowerCase());
    const relId = nextRel();
    rels.push({ id: relId, type: `${partsRelationshipNamespace}/table`, target: `../tables/table${id}.xml` });
    parts[`xl/tables/table${id}.xml`] = tableXml({
      id,
      name: tableName,
      ref: `A${headerLast}:${lastColumn}${dataEnd}`,
      filterRef: `A${headerLast}:${lastColumn}${dataLast}`,
      headers: tableHeaders,
      totals: totalsOn ? numeric : undefined,
      options: tableConfig ?? {},
    });
    overrides.push([`xl/tables/table${id}.xml`, `${partsMime}.table+xml`]);
    tail += `<tableParts count="1"><tablePart r:id="${relId}"/></tableParts>`;
  } else if (autoFilterConfig && headerRows > 0) {
    const ref = `A${headerLast}:${lastColumn}${Math.max(headerLast, dataLast)}`;
    filterRange = `$A$${headerLast}:$${lastColumn}$${Math.max(headerLast, dataLast)}`;
    const columnsXml = [...equalsFilters]
      .map(
        ([index, values]) =>
          `<filterColumn colId="${index}"><filters>${[...values].map((v) => `<filter val="${xmlEscape(v)}"/>`).join('')}</filters></filterColumn>`,
      )
      .join('');
    autoFilterXml = `<autoFilter ref="${ref}">${columnsXml}</autoFilter>`;
  }
  if (imageAnchors.length) {
    const number = ++context.drawingCount;
    const drawingRel = nextRel();
    rels.push({ id: drawingRel, type: `${partsRelationshipNamespace}/drawing`, target: `../drawings/drawing${number}.xml` });
    parts[`xl/drawings/drawing${number}.xml`] = drawingXml(imageAnchors);
    parts[`xl/drawings/_rels/drawing${number}.xml.rels`] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${mediaPaths
      .map((m) => `<Relationship Id="${m.relId}" Type="${partsRelationshipNamespace}/image" Target="../media/${m.path.split('/').pop()}"/>`)
      .join('')}</Relationships>`;
    overrides.push([`xl/drawings/drawing${number}.xml`, 'application/vnd.openxmlformats-officedocument.drawing+xml']);
    tail = `<drawing r:id="${drawingRel}"/>${tail}`;
  }
  if (options.xlsx?.pageSetup) tail = pageSetupXml(options.xlsx.pageSetup) + tail;
  if (hyperlinks.length || internalLinks.length)
    tail = `<hyperlinks>${[...hyperlinks, ...internalLinks].join('')}</hyperlinks>${tail}`;
  if (notes.length) {
    const number = ++context.commentCount;
    const commentsId = nextRel();
    rels.push({ id: commentsId, type: `${partsRelationshipNamespace}/comments`, target: `../comments${number}.xml` });
    const vmlId = nextRel();
    rels.push({ id: vmlId, type: `${partsRelationshipNamespace}/vmlDrawing`, target: `../drawings/vmlDrawing${number}.vml` });
    parts[`xl/comments${number}.xml`] = commentsXml(notes);
    parts[`xl/drawings/vmlDrawing${number}.vml`] = notesDrawingXml(sheetIndex, notes);
    overrides.push([`xl/comments${number}.xml`, `${partsMime}.comments+xml`]);
    // legacyDrawing sits before tableParts in the schema order.
    tail = tail.replace(/<tableParts/u, `<legacyDrawing r:id="${vmlId}"/><tableParts`);
    if (!tail.includes('legacyDrawing')) tail += `<legacyDrawing r:id="${vmlId}"/>`;
  }
  const allRows = [...topXml, ...sheetRows, ...(totalsXml ? [totalsXml] : []), ...bottomXml, ...hookXml];
  return {
    name: sheet,
    sheetXml: `${xml}<worksheet xmlns="${sheetNamespace}" xmlns:r="${relationshipNamespace}">${sheetPr}${freeze}${sheetFormat}${cols}<sheetData>${allRows.join('')}</sheetData>${sheetProtectionPart}${autoFilterXml}${mergeXml}${tail}</worksheet>`,
    rels,
    parts,
    overrides,
    ...(filterRange && { filterRange }),
    ...(options.xlsx?.pageSetup?.repeatHeaderRows && headerRows > 0 && { printTitles: '$' + String(base + 1) + ':$' + String(headerLast) }),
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
