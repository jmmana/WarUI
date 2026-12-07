/**
 * GRID-A20-F25: streaming import for large files.
 *
 * Bytes are read in chunks (Blob.stream(), a ReadableStream, or slices of a
 * string or buffer), decoded and tokenized by the stream decoder (in a worker
 * with `useWorker`), mapped and validated batch by batch, and committed batch
 * by batch. Validation reports are aggregated across batches: counts by column
 * and message plus the first `maxReportedErrors` issues with their source line.
 */
import { importTable, type ImportMappingOptions } from './csv-import.js';
import type { CsvDelimiter } from './csv-import.js';
import type { ImportCell } from './import-table.js';
import {
  createImportUniqueState,
  validateImportedRows,
  type ImportIssue,
  type ImportRow,
  type ImportValidationCommon,
  type ValidatedImportColumn,
} from './import-validation.js';
import type { DecodedRecord, StreamImportFormat } from './stream-codec.js';
import {
  createInlineStreamTransport,
  createWorkerStreamTransport,
  type StreamWorkerLike,
  ownBuffer,
  type StreamTransport,
} from './stream-worker.js';
import { yieldToMain } from './streaming-export.js';

export type StreamImportInput =
  | Blob
  | ReadableStream<Uint8Array>
  | string
  | Uint8Array
  | ArrayBuffer;

/** `reject` validates the whole file first and commits nothing when a row is invalid. */
export type StreamInvalidPolicy = 'skip' | 'importWithErrors' | 'reject';

export interface StreamImportOptions
  extends ImportMappingOptions,
    Omit<ImportValidationCommon, 'onInvalid' | 'importValidated'> {
  /** Marks the import as streamed (`importOptions.stream`). Always on here. */
  readonly stream?: boolean;
  /** `csv` (default) or `jsonl`; guessed from a Blob name or type when omitted. */
  readonly format?: StreamImportFormat;
  readonly delimiter?: CsvDelimiter | 'auto';
  readonly encoding?: string;
  /** CSV: the first record holds the headers. Default true. */
  readonly hasHeader?: boolean;
  /** Rows validated and committed together. Default 5000. */
  readonly batchSize?: number;
  /** Size hint for ReadableStream input (for example Content-Length), for percent and ETA. */
  readonly totalBytes?: number;
  /** Bytes read per chunk from strings and buffers. Default 1 MiB. */
  readonly readChunkBytes?: number;
  readonly onInvalid?: StreamInvalidPolicy;
  /** Issues kept with their line; the rest are only counted. Default 1000. */
  readonly maxReportedErrors?: number;
  /** Decode and tokenize in a worker. Needs `createWorker` here or on the grid. */
  readonly useWorker?: boolean;
  readonly createWorker?: () => StreamWorkerLike;
  readonly signal?: AbortSignal;
  readonly onProgress?: (progress: StreamImportProgress) => void;
  /** Target columns for mapping and validation. Grids default to their own columns. */
  readonly columns?: readonly ValidatedImportColumn[];
}

export interface StreamImportProgress {
  readonly phase: 'validate' | 'commit';
  readonly processedRows: number;
  readonly committedRows: number;
  readonly bytesRead: number;
  /** Known for Blobs, strings and buffers. */
  readonly totalBytes?: number;
  readonly percent?: number;
  readonly etaMs?: number;
  readonly batch: number;
}

/** Aggregated validation report of a streaming import. */
export interface StreamImportReport {
  readonly validCount: number;
  readonly invalidCount: number;
  /** Invalid rows left out (`skip`) or the whole file (`reject`). */
  readonly skippedCount: number;
  /** All issues, including the ones not kept in `errors`. */
  readonly errorCount: number;
  readonly errors: readonly ImportIssue[];
  readonly truncatedErrors: boolean;
  readonly byColumn: Readonly<Record<string, number>>;
  readonly byMessage: Readonly<Record<string, number>>;
}

export interface StreamImportBatchInfo {
  readonly batch: number;
  readonly firstLine: number;
  /** True for the first committed batch (a `replace` commit applies to it only). */
  readonly first: boolean;
}

export interface StreamImportResult {
  readonly report: StreamImportReport;
  readonly committedRows: number;
  readonly batches: number;
  readonly bytesRead: number;
  readonly durationMs: number;
  readonly worker: boolean;
  /** Largest number of rows held at once (one batch). */
  readonly peakBatchRows: number;
}

export interface StreamImportHost {
  /** Commits one batch of valid rows. Batches arrive in file order. */
  readonly commit: (
    rows: readonly ImportRow[],
    info: StreamImportBatchInfo,
  ) => void | Promise<void>;
  /** Used when `options.columns` is not given. */
  readonly columns: readonly ValidatedImportColumn[];
  readonly createWorker?: (() => StreamWorkerLike) | undefined;
  readonly now?: () => number;
}

async function* chunksOf(
  input: StreamImportInput,
  size: number,
): AsyncGenerator<Uint8Array> {
  if (typeof input === 'string') {
    const encoder = new TextEncoder();
    for (let start = 0; start < input.length; ) {
      let end = Math.min(input.length, start + size);
      const last = input.charCodeAt(end - 1);
      if (end < input.length && last >= 0xd800 && last <= 0xdbff) end--;
      yield encoder.encode(input.slice(start, end));
      start = end;
    }
    return;
  }
  if (input instanceof ArrayBuffer || input instanceof Uint8Array) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    for (let start = 0; start < bytes.length; start += size)
      yield bytes.slice(start, start + size);
    return;
  }
  const stream =
    typeof (input as Blob).stream === 'function'
      ? (input as Blob).stream()
      : (input as ReadableStream<Uint8Array>);
  const reader = stream.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      if (value?.length) yield value;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

function inputSize(input: StreamImportInput): number | undefined {
  if (typeof input === 'string') return undefined;
  if (input instanceof ArrayBuffer) return input.byteLength;
  if (input instanceof Uint8Array) return input.length;
  return typeof (input as Blob).size === 'number' ? (input as Blob).size : undefined;
}

function guessFormat(input: StreamImportInput): StreamImportFormat {
  const blob = input as Partial<File>;
  const name = typeof blob.name === 'string' ? blob.name.toLowerCase() : '';
  const type = typeof blob.type === 'string' ? blob.type.toLowerCase() : '';
  return /\.(jsonl|ndjson)$/u.test(name) || /ndjson|jsonl|json-seq/u.test(type)
    ? 'jsonl'
    : 'csv';
}

function abortError(): DOMException {
  return new DOMException('The import was aborted.', 'AbortError');
}

let jobs = 0;

/**
 * Streams a CSV or JSON Lines file into `host.commit`, batch by batch.
 * Grids use `grid.importStream(input, options)`.
 */
export async function streamImport(
  input: StreamImportInput,
  host: StreamImportHost,
  options: StreamImportOptions = {},
): Promise<StreamImportResult> {
  const now = host.now ?? (() => performance.now());
  const began = now();
  const policy = options.onInvalid ?? 'skip';
  if (
    policy === 'reject' &&
    !(typeof input === 'string' || input instanceof ArrayBuffer || input instanceof Uint8Array) &&
    typeof (input as Blob).stream !== 'function'
  )
    throw new TypeError(
      'onInvalid "reject" reads the input twice (validate, then commit); pass a Blob, string or buffer instead of a ReadableStream.',
    );
  const format = options.format ?? guessFormat(input);
  const batchSize = Math.max(1, Math.floor(options.batchSize ?? 5000));
  const readSize = Math.max(1024, Math.floor(options.readChunkBytes ?? 1_048_576));
  const maxErrors = Math.max(0, Math.floor(options.maxReportedErrors ?? 1000));
  const totalBytes = options.totalBytes ?? inputSize(input);
  const factory = options.createWorker ?? host.createWorker;
  const columns = options.columns ?? host.columns;
  let worker = false;

  const pass = async (commit: boolean) => {
    const errors: ImportIssue[] = [];
    const byColumn = Object.create(null) as Record<string, number>;
    const byMessage = Object.create(null) as Record<string, number>;
    let errorCount = 0;
    let valid = 0;
    let invalid = 0;
    let skipped = 0;
    let committed = 0;
    let processed = 0;
    let batches = 0;
    let bytesRead = 0;
    let peak = 0;
    const issue = (entry: ImportIssue) => {
      errorCount++;
      byColumn[entry.column] = (byColumn[entry.column] ?? 0) + 1;
      byMessage[entry.message] = (byMessage[entry.message] ?? 0) + 1;
      if (errors.length < maxErrors) errors.push(entry);
    };
    const unique = createImportUniqueState(columns, options.existingRows);
    let headers: string[] | undefined;
    let batch: DecodedRecord[] = [];

    const flush = async () => {
      if (!batch.length) return;
      const records = batch;
      batch = [];
      peak = Math.max(peak, records.length);
      let tableHeaders: string[];
      let rows: ImportCell[][];
      if (format === 'jsonl') {
        const keys = new Map<string, number>();
        for (const record of records)
          if ('object' in record)
            for (const key of Object.keys(record.object))
              if (!keys.has(key)) keys.set(key, keys.size);
        tableHeaders = [...keys.keys()];
        rows = records.map((record) =>
          'object' in record
            ? tableHeaders.map((key) =>
                Object.hasOwn(record.object, key) ? (record.object[key] ?? null) : null,
              )
            : [],
        );
      } else {
        const width = Math.max(
          headers?.length ?? 0,
          ...records.map((record) => ('values' in record ? record.values.length : 0)),
        );
        tableHeaders =
          headers ?? Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
        rows = records.map((record) =>
          'values' in record ? [...record.values] : [],
        );
      }
      const sourceLines = records.map(({ line }) => line);
      const { mapping } = importTable(
        columns,
        { headers: tableHeaders, rows, sourceLines },
        options,
        format === 'jsonl' ? 'JSON Lines' : 'CSV',
      );
      const validated = await validateImportedRows(
        columns,
        { rows, mapping, sourceLines },
        options,
        unique,
      );
      const keep: ImportRow[] = [];
      validated.rows.forEach((row, index) => {
        const problems = validated.issues[index] ?? [];
        problems.forEach(issue);
        if (problems.length) {
          invalid++;
          if (policy === 'skip') skipped++;
          else keep.push(row);
        } else {
          valid++;
          keep.push(row);
        }
      });
      processed += records.length;
      batches++;
      if (commit && keep.length) {
        await host.commit(keep, {
          batch: batches,
          firstLine: sourceLines[0] ?? 0,
          first: committed === 0,
        });
        committed += keep.length;
      }
      const elapsed = now() - began;
      const percent =
        totalBytes === undefined
          ? undefined
          : totalBytes === 0
            ? 100
            : Math.min(100, Math.floor((bytesRead / totalBytes) * 100));
      options.onProgress?.({
        phase: commit ? 'commit' : 'validate',
        processedRows: processed,
        committedRows: committed,
        bytesRead,
        batch: batches,
        ...(totalBytes !== undefined && { totalBytes }),
        ...(percent !== undefined && { percent }),
        ...(totalBytes !== undefined &&
          bytesRead > 0 && {
            etaMs: Math.max(
              0,
              Math.round((elapsed / bytesRead) * (totalBytes - bytesRead)),
            ),
          }),
      });
      await yieldToMain();
      if (options.signal?.aborted) throw abortError();
    };

    const take = async (records: readonly DecodedRecord[]) => {
      for (const record of records) {
        if ('error' in record) {
          invalid++;
          skipped++;
          issue({ line: record.line, column: '', message: record.error });
          continue;
        }
        if (
          format === 'csv' &&
          headers === undefined &&
          options.hasHeader !== false &&
          'values' in record
        ) {
          headers = record.values.map((value) => String(value ?? ''));
          continue;
        }
        batch.push(record);
        if (batch.length >= batchSize) await flush();
      }
    };

    const job = ++jobs;
    let transport: StreamTransport | undefined;
    if (options.useWorker && factory) {
      try {
        transport = createWorkerStreamTransport(factory());
      } catch {
        transport = undefined;
      }
    }
    transport ??= createInlineStreamTransport();
    worker = transport.inWorker;
    try {
      if (options.signal?.aborted) throw abortError();
      await transport.request({
        type: 'decode-begin',
        job,
        spec: {
          format,
          ...(options.delimiter !== undefined && { delimiter: options.delimiter }),
          ...(options.encoding !== undefined && { encoding: options.encoding }),
        },
      });
      let seq = 0;
      for await (const bytes of chunksOf(input, readSize)) {
        if (options.signal?.aborted) throw abortError();
        bytesRead += bytes.length;
        const response = await transport.request(
          { type: 'decode-bytes', job, seq: ++seq, bytes },
          transport.inWorker ? ownBuffer(bytes) : [],
        );
        if (response.type === 'records') await take(response.records);
      }
      const response = await transport.request({ type: 'decode-end', job, seq: ++seq });
      if (response.type === 'records') await take(response.records);
      await flush();
    } finally {
      transport.close(job);
    }
    if (options.signal?.aborted) throw abortError();
    const report: StreamImportReport = {
      validCount: valid,
      invalidCount: invalid,
      skippedCount: skipped,
      errorCount,
      errors,
      truncatedErrors: errorCount > errors.length,
      byColumn: { ...byColumn },
      byMessage: { ...byMessage },
    };
    return { report, committed, batches, bytesRead, peak };
  };

  let outcome = await pass(policy !== 'reject');
  if (policy === 'reject') {
    if (outcome.report.invalidCount === 0) outcome = await pass(true);
    else
      outcome = {
        ...outcome,
        report: {
          ...outcome.report,
          skippedCount: outcome.report.validCount + outcome.report.invalidCount,
        },
      };
  }
  return {
    report: outcome.report,
    committedRows: outcome.committed,
    batches: outcome.batches,
    bytesRead: outcome.bytesRead,
    durationMs: Math.max(0, now() - began),
    worker,
    peakBatchRows: outcome.peak,
  };
}
