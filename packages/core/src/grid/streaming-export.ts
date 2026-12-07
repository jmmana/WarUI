/**
 * GRID-A20-F25: streaming export for large datasets.
 *
 * Pipeline: data source pages (local snapshot, the grid's remote source or a
 * custom `dataSource`) -> values resolved in this thread in time-sliced loops
 * -> chunk encoder (in a worker with `useWorker`) -> sink (file stream,
 * WritableStream, `onChunk`, or chunked Blob assembly). At most two pages are
 * held at once (the one being written and the one prefetched), so peak extra
 * memory is about `2 x chunkSize` rows plus one encoded chunk, whatever the
 * total row count. See docs/a20-f25-streaming.md.
 */
import type { ColumnDef, GridApi } from './create-grid.js';
import {
  resolveColumns,
  resolveExportValue,
  type GridExportOptions,
  type GridExportScope,
} from './csv-export.js';
import { buildHeaderMatrix } from './export-headers.js';
import {
  createExportLocaleFormatter,
  hasLocaleOptions,
} from './export-locale.js';
import {
  ExportCancelledError,
  downloadBlob,
  exportMimeTypes,
  type ExportResult,
  type ExportStartOptions,
  type ExportWarning,
  type GridExportStartEvent,
} from './export-output.js';
import type { createGridEvents } from './events.js';
import { usesRowModel } from './export-rows.js';
import { createJsonRowMapper } from './json-export.js';
import type { RemoteSource } from './remote.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';
import type {
  StreamCsvCell,
  StreamEncoderEnd,
  StreamEncoderSpec,
  StreamExportFormat,
} from './stream-codec.js';
import {
  createInlineStreamTransport,
  createWorkerStreamTransport,
  type StreamWorkerLike,
  type StreamTransport,
} from './stream-worker.js';
import {
  coordinate,
  escapeXml,
  mime,
  packageRelationshipNamespace,
  relationshipNamespace,
  sheetNamespace,
  toCell,
  xml,
  type XlsxExportOptions,
} from './xlsx-export.js';
import { createStyleRegistry, type XlsxCellStyle } from './xlsx-styles.js';

export interface ExportFetchRequest {
  /** Inclusive start index of the page. */
  readonly startIndex: number;
  /** Exclusive end index: `startIndex + chunkSize`. */
  readonly endIndex: number;
  /** Aborted when the export is cancelled or fails; pass it to fetch(). */
  readonly signal: AbortSignal;
  /** `nextCursor` of the previous page; absent for the first page. */
  readonly cursor?: unknown;
  /** Token returned by `openSnapshot`, when the source has one. */
  readonly snapshot?: unknown;
  /** 0 on the first try, then 1, 2, ... on retries. */
  readonly attempt: number;
}

export interface ExportFetchResult<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly totalCount?: number;
  /** Ends the export after this page. An empty page also ends it. */
  readonly isLastBlock?: boolean;
  readonly nextCursor?: unknown;
}

/** Paging contract for exports. Same shape as `RemoteSource.fetchWindow`, plus snapshots. */
export interface ExportDataSource<TRow extends object> {
  fetchRows(
    request: ExportFetchRequest,
  ): ExportFetchResult<TRow> | PromiseLike<ExportFetchResult<TRow>>;
  /** Opens a consistent read view; its token is sent with every page. */
  openSnapshot?(signal: AbortSignal): unknown;
  /** Always called once the export ends, fails or is cancelled. */
  closeSnapshot?(snapshot: unknown): void | PromiseLike<void>;
}

/**
 * `snapshot`: rows are read from a fixed view (local exports, or a source with
 * `openSnapshot`). `cursor`: the source pages by `nextCursor`, which is stable
 * against inserts and deletes. `offset`: index paging; rows inserted or removed
 * during the export can be skipped or repeated (a warning is raised).
 */
export type ExportConsistency = 'snapshot' | 'cursor' | 'offset';

export interface StreamRetryPolicy {
  /** Retries after the first failure of a page. Default 2. */
  readonly retries?: number;
  /** Delay before the first retry. Default 250 ms. */
  readonly delayMs?: number;
  /** Multiplier per retry. Default 2. */
  readonly factor?: number;
  /** Upper bound of one delay. Default 5000 ms. */
  readonly maxDelayMs?: number;
}

/** What `FileSystemFileHandle.createWritable()` returns, reduced to what the export uses. */
export interface WritableFileLike {
  write(data: Uint8Array): unknown;
  close(): unknown;
  abort?(reason?: unknown): unknown;
}

export interface FileHandleLike {
  createWritable(): WritableFileLike | Promise<WritableFileLike>;
}

export interface StreamExportOptions<TRow extends object = object> {
  /** Turns `runExport` into a streaming export. */
  readonly stream?: boolean;
  /** Rows per page and per encoded chunk. Default 1000, range 1..100000. */
  readonly chunkSize?: number;
  /** Encode chunks in a worker. Needs `createWorker` here or on the grid. */
  readonly useWorker?: boolean;
  readonly createWorker?: () => StreamWorkerLike;
  /** Writes straight to a file (File System Access API). */
  readonly fileHandle?: FileHandleLike;
  /** Writes to any WritableStream (for example a fetch upload or a service worker). */
  readonly writable?: WritableStream<Uint8Array>;
  /** Overrides the grid's local rows or remote source. */
  readonly dataSource?: ExportDataSource<TRow>;
  readonly retry?: StreamRetryPolicy;
  /** After the last retry, finish the file with the rows written so far instead of failing. */
  readonly partialOnError?: boolean;
  /** Longest synchronous slice of the value loop before yielding. Default 12 ms. */
  readonly timeSliceMs?: number;
}

export interface StreamExportStats {
  readonly chunkSize: number;
  readonly chunks: number;
  readonly bytesWritten: number;
  /** Most source rows held at once (current page plus the prefetched one). */
  readonly peakBufferedRows: number;
  /** Largest encoded chunk waiting for the sink. */
  readonly peakChunkBytes: number;
  /** Longest synchronous slice of this pipeline in the calling thread. */
  readonly longestSliceMs: number;
  readonly worker: boolean;
  readonly consistency: ExportConsistency;
  readonly fetches: number;
  readonly retries: number;
}

export interface StreamExportResult extends ExportResult {
  /** True when `partialOnError` finished the file after a failure. */
  readonly partial: boolean;
  /** True when the XLSX row limit cut the export. */
  readonly truncated: boolean;
  readonly error?: unknown;
  readonly stats: StreamExportStats;
}

export class StreamExportError extends Error {
  override readonly name = 'StreamExportError';
  constructor(
    message: string,
    readonly rowsWritten: number,
    options?: { cause?: unknown },
  ) {
    super(message, options);
  }
}

export const streamExportFormats: readonly StreamExportFormat[] = [
  'csv',
  'jsonl',
  'xlsx',
];

const streamMimeTypes: Readonly<Record<StreamExportFormat, string>> = {
  csv: exportMimeTypes.csv ?? 'text/csv;charset=utf-8',
  jsonl: 'application/x-ndjson',
  xlsx: exportMimeTypes.xlsx ?? `${mime}.sheet`,
};

const XLSX_ROW_LIMIT = 1_048_576;
const XLSX_COLUMN_LIMIT = 16_384;

/** True when the browser can stream to a user-picked file (`showSaveFilePicker`). */
export function supportsFileStreams(): boolean {
  return (
    typeof (globalThis as { showSaveFilePicker?: unknown })
      .showSaveFilePicker === 'function'
  );
}

export interface StreamExportHost<TRow extends object> {
  readonly grid: Pick<GridApi<TRow>, 'getColumns' | 'getCellValue'>;
  /** @internal */
  readonly events?: Pick<ReturnType<typeof createGridEvents>, 'emit' | 'emitCollect'>;
  readonly gridLocale?: string | undefined;
  /** Rows in scope, captured once (snapshot semantics). */
  readonly getRows?: (scope: GridExportScope | undefined) => readonly TRow[];
  /** Used when the grid has `rowModel: 'remote'` and no `dataSource` is given. */
  readonly remoteSource?: RemoteSource<TRow> | undefined;
  readonly createWorker?: (() => StreamWorkerLike) | undefined;
  readonly download?: (blob: Blob, fileName: string) => boolean;
  readonly onError?: (columnId: string, error: unknown) => void;
  readonly onDuplicate?: (ids: readonly string[]) => void;
  /** Test hooks: clock and yield. */
  readonly now?: () => number;
  readonly yieldToMain?: () => Promise<void>;
}

type Options<TRow extends object> = ExportStartOptions & StreamExportOptions<TRow>;

function abortError(): DOMException {
  return new DOMException('The export was aborted.', 'AbortError');
}

/** Yields to the event loop: `scheduler.yield()` where available, else a macrotask. */
export function yieldToMain(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } })
    .scheduler;
  if (typeof scheduler?.yield === 'function') return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/** Normalizes a CSV value so it survives structured cloning with the same quoted text. */
function csvCell(value: unknown): StreamCsvCell {
  if (
    value === null ||
    value === undefined ||
    value instanceof Date ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return value;
  if (typeof value === 'object') return JSON.stringify(value) ?? '';
  return '';
}

interface FormatPlan<TRow extends object> {
  readonly spec: StreamEncoderSpec;
  /** Prepared header rows (CSV and XLSX). */
  readonly header: readonly unknown[];
  readonly headerRows: number;
  readonly rowLimit: number;
  prepare(row: TRow, index: number): unknown;
  final(): StreamEncoderEnd | undefined;
}

function planFormat<TRow extends object>(
  host: StreamExportHost<TRow>,
  options: Options<TRow>,
  format: StreamExportFormat,
  warn: (code: string, columnId?: string) => void,
): FormatPlan<TRow> {
  const { grid } = host;
  const onError = (columnId: string, error: unknown) => {
    if (!host.onError) throw error;
    host.onError(columnId, error);
  };
  if (format === 'jsonl') {
    const mapper = createJsonRowMapper(
      grid,
      options as never,
      (columnId, error) => host.onError?.(columnId, error),
      (columnId) => warn('non-finite', columnId),
    );
    return {
      spec: { format },
      header: [],
      headerRows: 0,
      rowLimit: Number.POSITIVE_INFINITY,
      prepare: (row) => mapper.map(row),
      final: () => undefined,
    };
  }
  const columns: readonly ColumnDef<TRow>[] = resolveColumns(
    grid.getColumns(),
    options as GridExportOptions,
    (ids) => {
      host.onDuplicate?.(ids);
      warn('duplicate-columns');
    },
  );
  const label = (column: ColumnDef<TRow>) =>
    column.exportHeader ?? column.header ?? column.id;
  const matrix =
    options.includeHeader === false
      ? undefined
      : buildHeaderMatrix(
          columns.map((column) => ({ id: column.id, label: label(column) })),
          options,
          false,
        );
  if (format === 'csv') {
    const locale =
      options.valueMode === 'formatted' &&
      (hasLocaleOptions(options) || host.gridLocale !== undefined)
        ? createExportLocaleFormatter(options, host.gridLocale, (code) =>
            warn(code),
          )
        : undefined;
    const mode = options.valueMode ?? 'raw';
    return {
      spec: { format, csv: options.csv ?? {} },
      header: (matrix?.rows ?? []).map((labels) =>
        labels.map((text) => csvCell(protectSpreadsheetValue(text, options))),
      ),
      headerRows: matrix?.rows.length ?? 0,
      rowLimit: Number.POSITIVE_INFINITY,
      prepare: (row) =>
        columns.map((column): StreamCsvCell => {
          try {
            const value = grid.getCellValue(row, column.id);
            return csvCell(
              protectSpreadsheetValue(
                resolveExportValue(
                  { row, column, value, format: 'csv' },
                  mode,
                  locale,
                ),
                options,
                { row, columnId: column.id, format: 'csv' },
              ),
            );
          } catch (error) {
            onError(column.id, error);
            return { verbatim: '' };
          }
        }),
      final: () => undefined,
    };
  }

  // XLSX: the same cell writer as the buffered export, inline strings only.
  if (columns.length > XLSX_COLUMN_LIMIT)
    throw new RangeError('Too many XLSX columns. Use CSV.');
  const xopts = options as unknown as XlsxExportOptions;
  const registry = createStyleRegistry((code) => warn(code));
  const headerStyle = registry.resolve({ font: { bold: true } });
  const wrapText = xopts.xlsx?.wrapText === true;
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
        alignment: { ...(wrapText && { wrapText: true }), ...extra?.alignment },
      }),
    };
    return numberFormat !== undefined ||
      merged.font ||
      merged.fill ||
      merged.border ||
      merged.alignment
      ? registry.resolve(merged)
      : 0;
  };
  const headerRows = matrix?.rows.length ?? 0;
  const header = (matrix?.rows ?? []).map((labels, rowIndex) => {
    const r = rowIndex + 1;
    return `<row r="${r}">${labels
      .map((text, index) =>
        toCell(coordinate(index, r), text, undefined, xopts, (code) => warn(code), undefined, () => headerStyle),
      )
      .join('')}</row>`;
  });
  const name = xopts.xlsx?.sheetName ?? 'Sheet1';
  const sheet =
    [...name.replace(/[[\]:*?/\\]/gu, '_').replace(/^'+|'+$/gu, '').trim()]
      .slice(0, 31)
      .join('') || 'Sheet1';
  if (sheet !== name) warn('sheet-name');
  const system1904 = xopts.xlsx?.dateSystem === '1904';
  const widths = columns.map((column) => column.exportWidth);
  const cols = widths.some((width) => width !== undefined)
    ? `<cols>${widths
        .map((width, index) =>
          width === undefined
            ? ''
            : `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`,
        )
        .join('')}</cols>`
    : '';
  const pane = headerRows
    ? `<pane ySplit="${headerRows}" topLeftCell="A${headerRows + 1}" activePane="bottomLeft" state="frozen"/>`
    : '';
  const mode = options.valueMode ?? 'raw';
  return {
    spec: {
      format,
      parts: [
        {
          name: '[Content_Types].xml',
          text: `${xml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}.worksheet+xml"/></Types>`,
        },
        {
          name: '_rels/.rels',
          text: `${xml}<Relationships xmlns="${packageRelationshipNamespace}"><Relationship Id="rId1" Type="${relationshipNamespace}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
        },
        {
          name: 'xl/workbook.xml',
          text: `${xml}<workbook xmlns="${sheetNamespace}" xmlns:r="${relationshipNamespace}"><workbookPr date1904="${system1904 ? 1 : 0}"/><sheets><sheet name="${escapeXml(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
        },
        {
          name: 'xl/_rels/workbook.xml.rels',
          text: `${xml}<Relationships xmlns="${packageRelationshipNamespace}"><Relationship Id="rId1" Type="${relationshipNamespace}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${relationshipNamespace}/styles" Target="styles.xml"/></Relationships>`,
        },
      ],
      streamed: {
        name: 'xl/worksheets/sheet1.xml',
        prefix: `${xml}<worksheet xmlns="${sheetNamespace}" xmlns:r="${relationshipNamespace}"><sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews>${cols}<sheetData>`,
      },
    },
    header,
    headerRows,
    rowLimit: XLSX_ROW_LIMIT - headerRows,
    prepare(row, index) {
      const rowNumber = headerRows + index + 1;
      let cells = '';
      columns.forEach((column, columnIndex) => {
        const reference = coordinate(columnIndex, rowNumber);
        try {
          const value = grid.getCellValue(row, column.id);
          const output = resolveExportValue(
            { column, row, value, format: 'xlsx' },
            mode,
          );
          const extra = xopts.exportCellStyle?.({ row, column, value: output });
          cells += toCell(
            reference,
            output,
            column,
            xopts,
            (code) => warn(code, column.id),
            row,
            (isDate) => cellStyle(column, extra, isDate),
          );
        } catch (error) {
          onError(column.id, error);
          cells += `<c r="${reference}"/>`;
        }
      });
      return `<row r="${rowNumber}">${cells}</row>`;
    },
    final: () => ({
      suffix: '</sheetData></worksheet>',
      parts: [
        { name: 'xl/styles.xml', text: `${xml}${registry.toXml(sheetNamespace)}` },
      ],
    }),
  };
}

interface Sink {
  readonly output: string;
  write(bytes: Uint8Array): Promise<void>;
  /** Writes the final bytes and closes; returns the assembled Blob or text, if any. */
  close(bytes: Uint8Array): Promise<{ blob?: Blob; text?: string }>;
  abort(reason: unknown): Promise<void>;
}

async function openSink<TRow extends object>(
  options: Options<TRow>,
  mimeType: string,
  format: StreamExportFormat,
  warn: (code: string) => void,
): Promise<Sink> {
  const toWriter = (writer: WritableFileLike, output: string): Sink => ({
    output,
    write: async (bytes) => void (await writer.write(bytes)),
    close: async (bytes) => {
      if (bytes.length) await writer.write(bytes);
      await writer.close();
      return {};
    },
    abort: async (reason) => void (await writer.abort?.(reason)),
  });
  if (options.fileHandle) {
    if (typeof options.fileHandle.createWritable === 'function')
      return toWriter(await options.fileHandle.createWritable(), 'file');
    warn('file-stream-unavailable');
  }
  if (options.writable) {
    const writer = options.writable.getWriter();
    return toWriter(
      {
        write: (data) => writer.write(data),
        close: () => writer.close(),
        abort: (reason) => writer.abort(reason),
      },
      'stream',
    );
  }
  const output = options.output ?? 'download';
  if (output === 'callback') {
    const onChunk = options.onChunk;
    if (!onChunk)
      throw new TypeError('The "callback" output requires an onChunk function.');
    let index = 0;
    return {
      output,
      write: async (bytes) =>
        void (await onChunk(bytes, { index: index++, last: false })),
      close: async (bytes) => {
        await onChunk(bytes, { index: index++, last: true });
        return {};
      },
      abort: () => Promise.resolve(),
    };
  }
  if (output === 'string') {
    if (format === 'xlsx')
      throw new TypeError(
        'The "string" output is not available for the binary "xlsx" format. Use "blob", "download" or "callback".',
      );
    warn('stream-buffered-output');
    const parts: Uint8Array[] = [];
    return {
      output,
      write: (bytes) => {
        parts.push(bytes);
        return Promise.resolve();
      },
      close: (bytes) => {
        parts.push(bytes);
        // Keep a leading BOM: the buffered string output has it too.
        const decoder = new TextDecoder('utf-8', { ignoreBOM: true });
        let text = '';
        for (const part of parts) text += decoder.decode(part, { stream: true });
        parts.length = 0;
        return Promise.resolve({ text: text + decoder.decode() });
      },
      abort: () => {
        parts.length = 0;
        return Promise.resolve();
      },
    };
  }
  // Chunked Blob assembly: each chunk becomes its own Blob part, which
  // browsers may keep outside the JS heap; the whole file still exists once.
  warn('stream-blob-assembly');
  let parts: Blob[] = [];
  return {
    output,
    write: (bytes) => {
      parts.push(new Blob([bytes as BlobPart]));
      return Promise.resolve();
    },
    close: (bytes) => {
      if (bytes.length) parts.push(new Blob([bytes as BlobPart]));
      const blob = new Blob(parts, { type: mimeType });
      parts = [];
      return Promise.resolve({ blob });
    },
    abort: () => {
      parts = [];
      return Promise.resolve();
    },
  };
}

function localSource<TRow extends object>(
  rows: readonly TRow[],
): ExportDataSource<TRow> {
  return {
    fetchRows: ({ startIndex, endIndex }) => ({
      rows: rows.slice(startIndex, endIndex),
      totalCount: rows.length,
      isLastBlock: endIndex >= rows.length,
    }),
  };
}

function remoteExportSource<TRow extends object>(
  remote: RemoteSource<TRow>,
): ExportDataSource<TRow> {
  let requestId = 0;
  return {
    async fetchRows({ startIndex, endIndex, signal, cursor }) {
      const result = await remote.fetchWindow({
        requestId: ++requestId,
        startIndex,
        endIndex,
        signal,
        ...(cursor !== undefined && { cursor }),
      });
      return {
        rows: result.rows,
        ...(result.countKind !== 'unknown' &&
          result.totalCount !== undefined && { totalCount: result.totalCount }),
        ...(result.isLastBlock !== undefined && { isLastBlock: result.isLastBlock }),
        ...(result.nextCursor !== undefined && { nextCursor: result.nextCursor }),
      };
    },
  };
}

let jobs = 0;

/**
 * Runs a streaming export with the grid lifecycle events (`exportStart`,
 * `exportProgress` with `etaMs`, `exportComplete`, `exportError`).
 */
export async function runStreamingExport<TRow extends object>(
  host: StreamExportHost<TRow>,
  input: Options<TRow>,
): Promise<StreamExportResult> {
  const now = host.now ?? (() => performance.now());
  const yieldFn = host.yieldToMain ?? yieldToMain;
  const began = now();
  const options = { ...input } as Options<TRow> & Record<string, unknown>;
  const format = options.format as StreamExportFormat;
  const warnings: ExportWarning[] = [];
  const seen = new Set<string>();
  const warn = (code: string, columnId?: string) => {
    const key = `${code}\u0000${columnId ?? ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    warnings.push({ code, ...(columnId !== undefined && { columnId }) });
  };
  const controller = new AbortController();
  const onUserAbort = () => controller.abort(options.signal?.reason);
  let transport: StreamTransport | undefined;
  let sink: Sink | undefined;
  let source: ExportDataSource<TRow> | undefined;
  let snapshot: unknown;
  let snapshotOpen = false;
  const job = ++jobs;
  let written = 0;
  const emitError = (error: unknown, reason: 'aborted' | 'cancelled' | 'failed') =>
    host.events?.emit('exportError', { error, reason, format: String(format) });

  const release = async (failure: unknown) => {
    options.signal?.removeEventListener('abort', onUserAbort);
    if (!controller.signal.aborted) controller.abort(failure);
    if (failure !== undefined) await sink?.abort(failure).catch(() => undefined);
    transport?.close(job);
    if (snapshotOpen) {
      snapshotOpen = false;
      await Promise.resolve(source?.closeSnapshot?.(snapshot)).catch(() => undefined);
    }
  };

  try {
    if (options.signal?.aborted) throw abortError();
    let prevented = false;
    const pending: Promise<unknown>[] = [];
    const startEvent: GridExportStartEvent = {
      format: String(format),
      scope: options.scope,
      options,
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
      waitUntil(promise) {
        pending.push(promise);
      },
    };
    if (host.events) {
      const collected = host.events.emitCollect('exportStart', startEvent);
      if (collected.errors.length) throw collected.errors[0];
      pending.push(...collected.pending);
    }
    await Promise.all(pending);
    if (prevented) throw new ExportCancelledError();
    if (options.signal?.aborted) throw abortError();
    options.signal?.addEventListener('abort', onUserAbort, { once: true });

    const current = options.format as StreamExportFormat;
    if (!streamExportFormats.includes(current))
      throw new RangeError(
        `Streaming export supports ${streamExportFormats.join(', ')}; got "${String(options.format)}".`,
      );
    const requested = options.chunkSize ?? 1000;
    const chunkSize = Number.isFinite(requested)
      ? Math.min(100_000, Math.max(1, Math.floor(requested)))
      : 1000;
    if (usesRowModel(options)) warn('stream-row-model-ignored');
    const plan = planFormat(host, options, current, warn);
    const mimeType = options.mimeType ?? streamMimeTypes[current];
    const baseName = options.fileName?.trim() || 'export';
    const fileName = baseName.toLowerCase().endsWith(`.${current}`)
      ? baseName
      : `${baseName}.${current}`;

    let consistency: ExportConsistency;
    if (options.dataSource) {
      source = options.dataSource;
      consistency = source.openSnapshot ? 'snapshot' : 'offset';
    } else if (host.remoteSource) {
      source = remoteExportSource(host.remoteSource);
      consistency = 'offset';
    } else {
      const rows = host.getRows?.(options.scope) ?? [];
      if (options.scope === 'selected' && rows.length === 0)
        warn('empty-selection');
      source = localSource(rows);
      consistency = 'snapshot';
    }

    const factory = options.createWorker ?? host.createWorker;
    if (options.useWorker && factory) {
      try {
        transport = createWorkerStreamTransport(factory());
      } catch {
        warn('worker-unavailable');
      }
    } else if (options.useWorker) warn('worker-unavailable');
    transport ??= createInlineStreamTransport();

    sink = await openSink(options, mimeType, current, (code) => warn(code));
    if (source.openSnapshot) {
      snapshot = await source.openSnapshot(controller.signal);
      snapshotOpen = true;
    }

    // Time slicing: the value loop yields after `timeSliceMs`.
    const budget = Math.max(1, options.timeSliceMs ?? 12);
    let sliceStart = now();
    let longestSlice = 0;
    const endSlice = () => {
      longestSlice = Math.max(longestSlice, now() - sliceStart);
    };
    const resume = () => {
      sliceStart = now();
    };
    const check = () => {
      if (controller.signal.aborted) throw abortError();
    };

    let bytesWritten = 0;
    let peakChunk = 0;
    let chunks = 0;
    const write = async (bytes: Uint8Array) => {
      peakChunk = Math.max(peakChunk, bytes.length);
      endSlice();
      await sink!.write(bytes);
      resume();
      check();
      bytesWritten += bytes.length;
    };
    const encode = async (
      message:
        | { type: 'encode-begin'; job: number; spec: StreamEncoderSpec }
        | { type: 'encode-rows'; job: number; seq: number; rows: readonly unknown[] }
        | { type: 'encode-end'; job: number; seq: number; final?: StreamEncoderEnd },
    ): Promise<Uint8Array> => {
      endSlice();
      const response = await transport!.request(message);
      resume();
      check();
      if (response.type !== 'bytes')
        throw new Error('Unexpected streaming worker response.');
      return response.bytes;
    };

    let seq = 0;
    await write(await encode({ type: 'encode-begin', job, spec: plan.spec }));
    if (plan.header.length)
      await write(
        await encode({ type: 'encode-rows', job, seq: ++seq, rows: plan.header }),
      );

    const retries = Math.max(0, Math.floor(options.retry?.retries ?? 2));
    const baseDelay = Math.max(0, options.retry?.delayMs ?? 250);
    const factor = Math.max(1, options.retry?.factor ?? 2);
    const maxDelay = Math.max(0, options.retry?.maxDelayMs ?? 5000);
    let fetches = 0;
    let retried = 0;
    const fetchPage = async (
      startIndex: number,
      cursor: unknown,
    ): Promise<ExportFetchResult<TRow>> => {
      for (let attempt = 0; ; attempt++) {
        check();
        fetches++;
        try {
          return await source!.fetchRows({
            startIndex,
            endIndex: startIndex + chunkSize,
            signal: controller.signal,
            attempt,
            ...(cursor !== undefined && { cursor }),
            ...(snapshotOpen && { snapshot }),
          });
        } catch (error) {
          check();
          if (attempt >= retries)
            throw new StreamExportError(
              `Fetching rows ${startIndex}-${startIndex + chunkSize} failed after ${attempt + 1} attempt(s).`,
              written,
              { cause: error },
            );
          retried++;
          warn('stream-retry');
          await delay(
            Math.min(maxDelay, baseDelay * factor ** attempt),
            controller.signal,
          );
        }
      }
    };

    let total: number | undefined;
    let buffered = 0;
    let peakBuffered = 0;
    let truncated = false;
    let partial = false;
    let failure: unknown;
    let startIndex = 0;
    // Rows count as buffered from the moment a page arrives until it is written.
    const fetchCounted = (start: number, cursor: unknown) => {
      const promise = fetchPage(start, cursor).then((result) => {
        buffered += result.rows.length;
        peakBuffered = Math.max(peakBuffered, buffered);
        return result;
      });
      promise.catch(() => undefined);
      return promise;
    };
    let next: Promise<ExportFetchResult<TRow>> | undefined = fetchCounted(
      0,
      undefined,
    );
    let first = true;
    while (next) {
      let page: ExportFetchResult<TRow>;
      try {
        endSlice();
        page = await next;
        resume();
      } catch (error) {
        if (!(error instanceof StreamExportError) || !options.partialOnError)
          throw error;
        partial = true;
        failure = error;
        warn('partial-result');
        break;
      }
      next = undefined;
      check();
      if (first) {
        first = false;
        if (
          options.dataSource &&
          consistency === 'offset' &&
          page.nextCursor !== undefined
        )
          consistency = 'cursor';
        if (consistency === 'offset' && (options.dataSource || host.remoteSource))
          warn('stream-offset-paging');
      }
      if (page.totalCount !== undefined) total = page.totalCount;
      const fetched = page.rows;
      startIndex += fetched.length;
      let rows = fetched;
      let last =
        page.isLastBlock === true ||
        fetched.length === 0 ||
        (total !== undefined && startIndex >= total);
      if (written + rows.length > plan.rowLimit) {
        rows = rows.slice(0, Math.max(0, plan.rowLimit - written));
        truncated = true;
        last = true;
        warn('xlsx-row-limit');
      }
      // Prefetch the next page while this one is prepared and written.
      if (!last) next = fetchCounted(startIndex, page.nextCursor);
      const prepared: unknown[] = [];
      for (const row of rows) {
        prepared.push(plan.prepare(row, written + prepared.length));
        if (now() - sliceStart >= budget) {
          endSlice();
          await yieldFn();
          resume();
          check();
        }
      }
      if (prepared.length) {
        await write(
          await encode({ type: 'encode-rows', job, seq: ++seq, rows: prepared }),
        );
        chunks++;
      }
      written += rows.length;
      buffered -= fetched.length;
      const percent =
        total === undefined
          ? undefined
          : total === 0
            ? 100
            : Math.min(100, Math.floor((written / total) * 100));
      const elapsed = now() - began;
      const etaMs =
        total !== undefined && written > 0
          ? Math.max(0, Math.round((elapsed / written) * (total - written)))
          : undefined;
      options.progress?.(written, total ?? written);
      host.events?.emit('exportProgress', {
        format: current,
        processedRows: written,
        totalRows: total ?? written,
        percent: percent ?? 0,
        ...(etaMs !== undefined && { etaMs }),
        bytesWritten,
        streaming: true,
      });
      if (last) break;
    }

    const final = await encode({
      type: 'encode-end',
      job,
      seq: ++seq,
      ...(plan.final() !== undefined && { final: plan.final() }),
    });
    peakChunk = Math.max(peakChunk, final.length);
    endSlice();
    const closed = await sink.close(final);
    bytesWritten += final.length;
    await release(undefined);

    const durationMs = Math.max(0, now() - began);
    const output = sink.output;
    if (output === 'download' && closed.blob) {
      const downloaded = (host.download ?? downloadBlob)(closed.blob, fileName);
      if (!downloaded) warn('download-unavailable');
    }
    const stats: StreamExportStats = {
      chunkSize,
      chunks,
      bytesWritten,
      peakBufferedRows: peakBuffered,
      peakChunkBytes: peakChunk,
      longestSliceMs: Math.round(longestSlice * 100) / 100,
      worker: transport.inWorker,
      consistency,
      fetches,
      retries: retried,
    };
    host.events?.emit('exportComplete', {
      format: current,
      scope: options.scope,
      fileName,
      output,
      rowCount: written,
      durationMs,
      warnings,
    });
    return {
      fileName,
      mimeType,
      rowCount: written,
      warnings,
      partial,
      truncated,
      ...(failure !== undefined && { error: failure }),
      ...(closed.blob && { blob: closed.blob }),
      ...(closed.text !== undefined && { text: closed.text }),
      stats,
    };
  } catch (error) {
    const aborted =
      options.signal?.aborted === true ||
      (error instanceof DOMException && error.name === 'AbortError');
    const reason = aborted
      ? 'aborted'
      : error instanceof ExportCancelledError
        ? 'cancelled'
        : 'failed';
    const surfaced = aborted ? abortError() : error;
    await release(surfaced);
    emitError(surfaced, reason);
    throw surfaced;
  }
}
