/**
 * GRID-A20-F23: export adapter registry. Adapters receive a normalized model
 * (columns, header matrix, typed rows) and never grid internals. The built-in
 * csv, json and xlsx formats are registered entries; while they are not
 * replaced, the grid keeps producing them with its native writers.
 */
import type { ColumnDef } from './create-grid.js';
import {
  resolveColumns,
  resolveExportValue,
  type GridExportOptions,
} from './csv-export.js';
import {
  buildHeaderMatrix,
  type ExportHeaderMatrix,
} from './export-headers.js';
import { createExportLocaleFormatter } from './export-locale.js';
import type { ExportProduced, ExportStartOptions } from './export-output.js';
import {
  buildExportRows,
  usesRowModel,
  type ExportRecord,
  type ExportRowGrid,
  type ExportRowKind,
} from './export-rows.js';
import { createHtmlExportAdapter } from './html-export.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';

export type ExportColumnType = 'string' | 'number' | 'boolean' | 'date';

export interface ExportAdapterCapabilities {
  /** Can render merged multi-level headers (`header.merges`). */
  readonly groupedHeaders?: boolean;
  /** Understands `group`, `subtotal` and `total` rows. */
  readonly totals?: boolean;
  /** Can write live formulas. */
  readonly formulas?: boolean;
  /** Consumes rows incrementally; `onChunk` raises no warning. */
  readonly streaming?: boolean;
  /** String values pass through the spreadsheet formula guard first. */
  readonly sanitizeFormulas?: boolean;
}

export interface ExportModelColumn {
  readonly id: string;
  readonly label: string;
  /** `exportType`, or inferred from the first non-empty value. */
  readonly type: ExportColumnType;
  readonly width?: number;
  readonly numberFormat?: string;
  /** Suggested alignment: `end` for numbers and dates. */
  readonly align: 'start' | 'end';
}

export interface ExportModelRow {
  readonly kind: ExportRowKind;
  readonly level: number;
  readonly rowId?: string | number;
  /** One value per column, resolved per `valueMode`; aggregates for totals, label in the first cell of group, subtotal and total rows. */
  readonly values: readonly unknown[];
  /** Display text per column: locale or formatter applied, HTML stripped, `''` when empty. */
  readonly text: readonly string[];
}

export interface ExportModel {
  readonly columns: readonly ExportModelColumn[];
  /** Undefined when `includeHeader` is false. */
  readonly header: ExportHeaderMatrix | undefined;
  readonly direction: 'ltr' | 'rtl';
  readonly locale: string;
  readonly title: string | undefined;
  /** File name including the adapter extension. */
  readonly fileName: string;
  readonly rowCount: number;
  /** The raw export options, for format-specific keys such as `options.pdf`. */
  readonly options: Readonly<Record<string, unknown>>;
}

export interface ExportAdapterContext extends ExportModel {
  readonly format: string;
  readonly signal: AbortSignal | undefined;
  /** Adds a warning to `ExportResult.warnings` and `exportComplete`. */
  warn(code: string, columnId?: string): void;
}

type Awaitable<T> = T | Promise<T>;

export interface ExportAdapter<TState = unknown> {
  readonly id: string;
  readonly label: string;
  /** File extension without the dot. */
  readonly extension: string;
  readonly mimeType: string;
  /** Binary adapters produce a `Uint8Array` and reject the `string` output. */
  readonly binary: boolean;
  readonly capabilities?: ExportAdapterCapabilities;
  begin(context: ExportAdapterContext): Awaitable<TState>;
  writeRows(
    state: TState,
    rows: readonly ExportModelRow[],
    context: ExportAdapterContext,
  ): Awaitable<void>;
  end(
    state: TState,
    context: ExportAdapterContext,
  ): Awaitable<string | Uint8Array>;
}

const registry = new Map<string, ExportAdapter>();
const builtins = new WeakSet<object>();

function validate(adapter: ExportAdapter): void {
  if (typeof adapter.id !== 'string' || !/^[A-Za-z0-9][\w.-]*$/u.test(adapter.id))
    throw new TypeError('An export adapter needs an id of letters, digits, "_", "-" or ".".');
  for (const key of ['label', 'extension', 'mimeType'] as const)
    if (typeof adapter[key] !== 'string' || !adapter[key])
      throw new TypeError(`Export adapter "${adapter.id}" needs a non-empty ${key}.`);
  if (typeof adapter.binary !== 'boolean')
    throw new TypeError(`Export adapter "${adapter.id}" needs a boolean binary flag.`);
  for (const key of ['begin', 'writeRows', 'end'] as const)
    if (typeof adapter[key] !== 'function')
      throw new TypeError(`Export adapter "${adapter.id}" needs a ${key} function.`);
}

/** Registers an adapter. A duplicate id fails unless `replace` is true. */
export function registerExportAdapter<TState>(
  adapter: ExportAdapter<TState>,
  options: { readonly replace?: boolean } = {},
): void {
  validate(adapter);
  if (registry.has(adapter.id) && !options.replace)
    throw new Error(
      `An export adapter with id "${adapter.id}" is already registered. Pass { replace: true } to replace it.`,
    );
  registry.set(adapter.id, adapter);
}

/** Removes an adapter; returns whether it existed. */
export function unregisterExportAdapter(id: string): boolean {
  return registry.delete(id);
}

export function getExportAdapters(): readonly ExportAdapter[] {
  return [...registry.values()];
}

export function getExportAdapter(id: string): ExportAdapter | undefined {
  return registry.get(id);
}

/** True for the unreplaced built-in csv, json and xlsx entries. */
export function isBuiltinExportAdapter(adapter: ExportAdapter): boolean {
  return builtins.has(adapter);
}

function quote(text: string): string {
  return /[",\r\n]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function jsonValue(value: unknown): unknown {
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  return typeof value === 'number' && !Number.isFinite(value) ? null : (value ?? null);
}

function builtin(adapter: ExportAdapter): void {
  builtins.add(adapter);
  registry.set(adapter.id, adapter);
}

interface Collected {
  rows: ExportModelRow[];
}

builtin({
  id: 'csv',
  label: 'CSV',
  extension: 'csv',
  mimeType: 'text/csv;charset=utf-8',
  binary: false,
  capabilities: { sanitizeFormulas: true },
  begin: (): Collected => ({ rows: [] }),
  writeRows: (state, rows) => {
    (state as Collected).rows.push(...rows);
  },
  end: (state, context) => {
    const lines = [
      ...(context.header?.rows ?? []).map((labels) => labels.map(quote).join(',')),
      ...(state as Collected).rows.map((row) =>
        row.values
          .map((_value, index) =>
            quote(row.text[index] ?? ''),
          )
          .join(','),
      ),
    ];
    return lines.join('\r\n');
  },
});

builtin({
  id: 'json',
  label: 'JSON',
  extension: 'json',
  mimeType: 'application/json',
  binary: false,
  begin: (): Collected => ({ rows: [] }),
  writeRows: (state, rows) => {
    (state as Collected).rows.push(...rows);
  },
  end: (state, context) =>
    JSON.stringify(
      (state as Collected).rows
        .filter(({ kind }) => kind === 'leaf')
        .map((row) =>
          Object.fromEntries(
            context.columns.map((column, index) => [
              column.id,
              jsonValue(row.values[index]),
            ]),
          ),
        ),
      null,
      2,
    ),
});

// GRID-A20-F25/F47: JSON Lines (NDJSON), one object per line. The grid writes
// it natively (same row mapping as JSON) so buffered and streamed output match.
builtin({
  id: 'jsonl',
  label: 'JSON Lines',
  extension: 'jsonl',
  mimeType: 'application/x-ndjson',
  binary: false,
  capabilities: { streaming: true },
  begin: (): Collected => ({ rows: [] }),
  writeRows: (state, rows) => {
    (state as Collected).rows.push(...rows);
  },
  end: (state, context) =>
    (state as Collected).rows
      .filter(({ kind }) => kind === 'leaf')
      .map(
        (row) =>
          `${JSON.stringify(
            Object.fromEntries(
              context.columns.map((column, index) => [
                column.id,
                jsonValue(row.values[index]),
              ]),
            ),
          )}\n`,
      )
      .join(''),
});

builtin({
  id: 'xlsx',
  label: 'Excel (XLSX)',
  extension: 'xlsx',
  mimeType:
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  binary: true,
  capabilities: {
    groupedHeaders: true,
    totals: true,
    formulas: true,
    sanitizeFormulas: true,
  },
  begin: () => undefined,
  writeRows: () => undefined,
  end: () => {
    throw new Error(
      'The built-in xlsx adapter is written by the grid. Register your own adapter with { replace: true } to override it.',
    );
  },
});

// GRID-A20-F13: PDF is a regular adapter over the normalized model, so it
// works with every output target and can be replaced like any other entry.
registry.set('pdf', createLazyPdfAdapter());
// GRID-A20-F48: standalone HTML.
registry.set('html', createHtmlExportAdapter());

/** Options inspected for capability negotiation. */
function negotiate(
  adapter: ExportAdapter,
  start: ExportStartOptions,
  warn: (code: string) => void,
): ExportStartOptions {
  const caps = adapter.capabilities ?? {};
  let options: ExportStartOptions = { ...start };
  if (!caps.groupedHeaders && start.headerGroups?.length) {
    warn('unsupported-header-groups');
    options = { ...options, headerGroupMode: 'flatten' };
  }
  if (!caps.totals && (start.groupTotals || start.grandTotal)) {
    warn('unsupported-totals');
    options = { ...options, groupTotals: false, grandTotal: false };
  }
  const xlsx = start.xlsx as { totalsAsFormulas?: boolean } | undefined;
  if (
    !caps.formulas &&
    (xlsx?.totalsAsFormulas === true || start.allowFormulaColumns?.length)
  )
    warn('unsupported-formulas');
  if (!caps.streaming && start.onChunk) warn('unsupported-streaming');
  return options;
}

function inferType(values: readonly unknown[]): ExportColumnType {
  const sample = values.find((value) => value !== null && value !== undefined && value !== '');
  if (typeof sample === 'number' || typeof sample === 'bigint') return 'number';
  if (typeof sample === 'boolean') return 'boolean';
  return sample instanceof Date ? 'date' : 'string';
}

export interface AdapterExportHost<TRow extends object> {
  readonly grid: ExportRowGrid<TRow>;
  readonly rows: readonly TRow[];
  readonly gridLocale?: string | undefined;
  readonly getRowId?: ((row: TRow, position: number) => unknown) | undefined;
  readonly onError?: (columnId: string, error: unknown) => void;
  readonly onDuplicate?: (ids: readonly string[]) => void;
}

const batchSize = 500;

/**
 * Runs an adapter over the grid rows: negotiates capabilities, builds the
 * normalized model and drives begin, writeRows and end.
 */
export async function runAdapterExport<TRow extends object>(
  adapter: ExportAdapter,
  host: AdapterExportHost<TRow>,
  startOptions: ExportStartOptions,
  warn: (code: string, columnId?: string) => void,
): Promise<ExportProduced> {
  if (adapter.binary && startOptions.output === 'string')
    throw new TypeError(
      `The "string" output is not available for the binary "${adapter.id}" format. Use "blob", "download" or "callback".`,
    );
  const options = negotiate(adapter, startOptions, warn);
  const caps = adapter.capabilities ?? {};
  const { grid } = host;
  const exported = resolveColumns(
    grid.getColumns(),
    options as GridExportOptions,
    host.onDuplicate,
  );
  const model = usesRowModel(options)
    ? buildExportRows(grid, host.rows, exported, options)
    : undefined;
  const columns: readonly ColumnDef<TRow>[] = model?.columns ?? exported;
  const records: readonly ExportRecord<TRow>[] =
    model?.records ??
    host.rows.map((row) => ({ kind: 'leaf' as const, level: 0, row }));
  const locale = createExportLocaleFormatter(options, host.gridLocale, warn);
  const formatted = options.valueMode === 'formatted';
  const guard = (value: unknown): unknown =>
    caps.sanitizeFormulas ? protectSpreadsheetValue(value, options) : value;
  const toText = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (value instanceof Date)
      return Number.isNaN(value.getTime()) ? '' : locale.formatDate(value);
    if (typeof value === 'number') return locale.formatNumber(value);
    if (typeof value === 'object') return JSON.stringify(value) ?? '';
    return typeof value === 'boolean' || typeof value === 'bigint'
      ? String(value)
      : '';
  };
  const stripHtml = (text: string) => text.replace(/<[^<>]*>/gu, '');

  const total = records.length;
  const rawSamples: unknown[][] = columns.map(() => []);
  const built: ExportModelRow[] = records.map((record, recordIndex) => {
    options.signal?.throwIfAborted();
    const values: unknown[] = [];
    const text: string[] = [];
    columns.forEach((column, columnIndex) => {
      let value: unknown = null;
      let shown = '';
      if (record.kind !== 'leaf' || record.row === undefined) {
        if (columnIndex === 0 && record.label !== undefined) {
          value = record.label;
          shown = record.label;
        } else {
          const aggregate = record.aggregates?.get(column.id)?.value;
          value = aggregate ?? null;
          shown = toText(value);
        }
      } else {
        const row = record.row;
        try {
          const raw = grid.getCellValue(row, column.id);
          rawSamples[columnIndex]?.push(raw);
          const context = { row, column, value: raw, format: 'csv' as const };
          value = resolveExportValue(
            context,
            formatted ? 'formatted' : 'raw',
            locale,
          );
          shown = stripHtml(
            toText(
              formatted
                ? value
                : resolveExportValue(context, 'formatted', locale),
            ),
          );
        } catch (error) {
          if (!host.onError) throw error;
          host.onError(column.id, error);
        }
      }
      values.push(guard(value));
      text.push(guard(shown) as string);
    });
    const id =
      record.kind === 'leaf' && record.row !== undefined
        ? (host.getRowId?.(record.row, recordIndex) as string | number | undefined)
        : undefined;
    return {
      kind: record.kind,
      level: record.level,
      ...(id !== undefined && { rowId: id }),
      values,
      text,
    };
  });

  const modelColumns: ExportModelColumn[] = columns.map((column, index) => {
    const type =
      column.exportType ??
      inferType(rawSamples[index] ?? []);
    return {
      id: column.id,
      label: column.exportHeader ?? column.header ?? column.id,
      type,
      ...(column.exportWidth !== undefined && { width: column.exportWidth }),
      ...(column.exportNumberFormat !== undefined && {
        numberFormat: column.exportNumberFormat,
      }),
      align: type === 'number' || type === 'date' ? 'end' : 'start',
    };
  });
  const header =
    options.includeHeader === false
      ? undefined
      : buildHeaderMatrix(
          modelColumns.map(({ id, label }) => ({
            id,
            label: String(guard(label)),
          })),
          options,
          caps.groupedHeaders === true,
        );
  const baseName = options.fileName?.trim() || 'export';
  const suffix = `.${adapter.extension}`;
  const fileName = baseName.toLowerCase().endsWith(suffix.toLowerCase())
    ? baseName
    : baseName + suffix;
  const title = typeof options.title === 'string' ? options.title : undefined;
  const context: ExportAdapterContext = {
    format: adapter.id,
    columns: modelColumns,
    header,
    direction: locale.direction,
    locale: locale.locale,
    title,
    fileName,
    rowCount: built.length,
    options,
    signal: options.signal,
    warn,
  };
  const state = await adapter.begin(context);
  for (let start = 0; start < built.length; start += batchSize) {
    options.signal?.throwIfAborted();
    const batch = built.slice(start, start + batchSize);
    await adapter.writeRows(state, batch, context);
    options.progress?.(Math.min(total, start + batch.length), total);
  }
  options.signal?.throwIfAborted();
  const output = await adapter.end(state, context);
  const common = { fileName, rowCount: built.length, mimeType: adapter.mimeType };
  if (adapter.binary) {
    const bytes =
      typeof output === 'string'
        ? new TextEncoder().encode(output)
        : new Uint8Array(output);
    return { ...common, bytes };
  }
  return {
    ...common,
    text:
      typeof output === 'string' ? output : new TextDecoder().decode(output),
  };
}

function escapeCell(text: string): string {
  return text
    .replace(/\\/gu, '\\\\')
    .replace(/\|/gu, '\\|')
    .replace(/\r?\n/gu, '<br>');
}

/** A small sample adapter that writes a GitHub-flavoured Markdown table. */
export function createMarkdownExportAdapter(): ExportAdapter<
  ExportModelRow[]
> {
  return {
    id: 'markdown',
    label: 'Markdown',
    extension: 'md',
    mimeType: 'text/markdown;charset=utf-8',
    binary: false,
    capabilities: { totals: true, sanitizeFormulas: false },
    begin: () => [],
    writeRows: (state, rows) => {
      state.push(...rows);
    },
    end: (state, context) => {
      const { columns } = context;
      const labels = context.header?.rows.at(-1) ?? columns.map(({ label }) => label);
      const line = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
      const rule = columns.map(({ align }) => (align === 'end' ? '---:' : ':---'));
      const body = state.map((row) =>
        line(
          row.text.map((cell, index) => {
            const escaped = escapeCell(cell);
            const bold = row.kind !== 'leaf' && (index === 0 || escaped !== '');
            return bold && escaped ? `**${escaped}**` : escaped;
          }),
        ),
      );
      return [
        ...(context.title ? [`# ${escapeCell(context.title)}`, ''] : []),
        line(labels.map(escapeCell)),
        line(rule),
        ...body,
        '',
      ].join('\n');
    },
  };
}

/**
 * The PDF writer is loaded on first use (`await import`), so grids that never
 * export PDF do not ship it. Same adapter id, capabilities and output.
 */
export function createLazyPdfAdapter(): ExportAdapter<{ rows: ExportModelRow[] }> {
  let loaded: Promise<ExportAdapter<unknown>> | undefined;
  const load = () =>
    (loaded ??= import('./pdf-export.js').then(
      (module) => module.createPdfExportAdapter() as ExportAdapter<unknown>,
    ));
  return {
    id: 'pdf',
    label: 'PDF',
    extension: 'pdf',
    mimeType: 'application/pdf',
    binary: true,
    capabilities: { groupedHeaders: true, totals: true },
    begin: () => ({ rows: [] }),
    writeRows: (state, rows) => {
      state.rows.push(...rows);
    },
    end: async (state, context) => {
      const adapter = await load();
      return adapter.end(state, context);
    },
  };
}
