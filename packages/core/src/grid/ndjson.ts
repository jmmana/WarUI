import type { ImportCell, ImportTable } from './import-table.js';
import type { GridApi } from './create-grid.js';
import type { ExportResult } from './export-output.js';
import type { JsonExportOptions } from './json-export.js';


/**
 * GRID-A20-F47: newline-delimited JSON. One JSON object per line; blank lines
 * are ignored, lines with extra fields add columns, invalid lines are
 * reported with their 1-based line number.
 */
export interface NdjsonLineError {
  readonly line: number;
  readonly message: string;
}

export interface NdjsonImportOptions {
  /** `skip` (default) reports and skips invalid lines; `fail` throws on the first. */
  readonly onInvalid?: 'skip' | 'fail';
  /** Called once per invalid line, as soon as it is found. */
  readonly onError?: (error: NdjsonLineError) => void;
  /** Aborts a long stream; `importNdjson` rejects with the signal's reason. */
  readonly signal?: AbortSignal;
}

export interface NdjsonImportResult {
  readonly table: ImportTable;
  readonly errors: readonly NdjsonLineError[];
  /** Non-empty lines read, valid or not. */
  readonly lineCount: number;
}

export class NdjsonImportError extends Error {
  constructor(
    readonly line: number,
    readonly reason: string,
  ) {
    super(`Invalid NDJSON at line ${line}: ${reason}`);
    this.name = 'NdjsonImportError';
  }
}

export type NdjsonSource =
  | string
  | ArrayBuffer
  | Uint8Array
  | ReadableStream<string | Uint8Array>
  | AsyncIterable<string | Uint8Array>;

const blocked = new Set(['__proto__', 'constructor', 'prototype']);

function cell(value: unknown): ImportCell {
  if (value === null || value === undefined) return null;
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  )
    return value;
  return JSON.stringify(value);
}

/** Incremental builder so that streams never hold the whole text. */
class Collector {
  readonly errors: NdjsonLineError[] = [];
  lineCount = 0;
  private readonly columns = new Map<string, number>();
  private readonly records: Map<number, ImportCell>[] = [];
  private readonly lines: number[] = [];

  constructor(private readonly options: NdjsonImportOptions) {}

  push(text: string, line: number): void {
    if (text.trim() === '') return;
    this.lineCount++;
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch (error) {
      this.fail(line, error instanceof Error ? error.message : 'Invalid JSON');
      return;
    }
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      this.fail(line, 'Expected a JSON object.');
      return;
    }
    const record = new Map<number, ImportCell>();
    for (const [key, entry] of Object.entries(value)) {
      if (blocked.has(key)) continue;
      let index = this.columns.get(key);
      if (index === undefined) {
        index = this.columns.size;
        this.columns.set(key, index);
      }
      record.set(index, cell(entry));
    }
    this.records.push(record);
    this.lines.push(line);
  }

  private fail(line: number, reason: string): void {
    if (this.options.onInvalid === 'fail') throw new NdjsonImportError(line, reason);
    const error = { line, message: reason };
    this.errors.push(error);
    this.options.onError?.(error);
  }

  result(): NdjsonImportResult {
    const width = this.columns.size;
    return {
      table: {
        headers: [...this.columns.keys()],
        rows: this.records.map((record) =>
          Array.from({ length: width }, (_, i) => record.get(i) ?? null),
        ),
        sourceLines: this.lines,
      },
      errors: this.errors,
      lineCount: this.lineCount,
    };
  }
}

/** Splits decoded chunks into lines (`\n` or `\r\n`), keeping the 1-based line number. */
async function feed(
  chunks: AsyncIterable<string | Uint8Array>,
  collector: Collector,
  signal?: AbortSignal,
): Promise<void> {
  const decoder = new TextDecoder();
  let rest = '';
  let line = 0;
  for await (const chunk of chunks) {
    signal?.throwIfAborted();
    rest +=
      typeof chunk === 'string'
        ? chunk
        : decoder.decode(chunk, { stream: true });
    const parts = rest.split('\n');
    rest = parts.pop() ?? '';
    for (const part of parts) collector.push(part.replace(/\r$/u, ''), ++line);
  }
  rest += decoder.decode();
  if (rest !== '') collector.push(rest.replace(/\r$/u, ''), ++line);
}

async function* streamChunks(
  stream: ReadableStream<string | Uint8Array>,
): AsyncGenerator<string | Uint8Array> {
  const reader = stream.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } finally {
    reader.releaseLock();
  }
}

function once(chunk: string | Uint8Array): AsyncIterable<string | Uint8Array> {
  return {
    [Symbol.asyncIterator]() {
      let finished = false;
      return {
        next: () => {
          const result: IteratorResult<string | Uint8Array> = finished
            ? { done: true, value: undefined }
            : { done: false, value: chunk };
          finished = true;
          return Promise.resolve(result);
        },
      };
    },
  };
}

export async function importNdjson(
  source: NdjsonSource,
  options: NdjsonImportOptions = {},
): Promise<NdjsonImportResult> {
  const collector = new Collector(options);
  let chunks: AsyncIterable<string | Uint8Array>;
  if (typeof source === 'string' || source instanceof Uint8Array)
    chunks = once(source);
  else if (source instanceof ArrayBuffer) chunks = once(new Uint8Array(source));
  else if (
    typeof (source as ReadableStream).getReader === 'function'
  )
    chunks = streamChunks(source as ReadableStream<string | Uint8Array>);
  else chunks = source as AsyncIterable<string | Uint8Array>;
  await feed(chunks, collector, options.signal);
  return collector.result();
}

/** Synchronous variant for text already in memory. */
export function parseNdjson(
  text: string,
  options: NdjsonImportOptions = {},
): NdjsonImportResult {
  const collector = new Collector(options);
  text.split('\n').forEach((line, index) =>
    collector.push(line.replace(/\r$/u, ''), index + 1),
  );
  return collector.result();
}

/**
 * One JSON object per line with the export column settings (`exportable`,
 * `exportHeader`, `exportValueGetter`). Goes through `runExport`, so lifecycle
 * events and `output` targets apply; the default output is `string`.
 */
export function exportNdjson<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'runExport'>,
  options: Omit<JsonExportOptions, 'format'> & {
    readonly output?: 'string' | 'blob' | 'download';
  } = {},
): Promise<ExportResult> {
  return grid.runExport({
    output: 'string',
    ...options,
    format: 'jsonl',
  } as unknown as JsonExportOptions);
}
