/**
 * GRID-A20-F15 and F16: output targets, lifecycle events and cancellation.
 * The pipeline is format-agnostic: a `produce` callback builds the file, so
 * CSV, JSON, XLSX and later PDF or print share one event flow.
 */
import type { GridExportOptions, GridExportScope } from './csv-export.js';
import type { createGridEvents } from './events.js';

export type ExportStartOptions = {
  -readonly [K in keyof Omit<GridExportOptions, 'format'>]: Omit<
    GridExportOptions,
    'format'
  >[K];
} & {
  format: string;
  xlsx?: Record<string, unknown>;
  json?: Record<string, unknown>;
  [key: string]: unknown;
};

export interface ExportWarning {
  readonly code: string;
  readonly columnId?: string;
}

export interface ExportResult {
  readonly blob?: Blob;
  readonly text?: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly rowCount: number;
  readonly warnings: readonly ExportWarning[];
}

export interface GridExportStartEvent {
  readonly format: string;
  readonly scope: GridExportScope | undefined;
  /** Mutable: changes made by listeners take effect before processing. */
  readonly options: ExportStartOptions;
  readonly defaultPrevented: boolean;
  /** Cancels the export; the promise rejects with `ExportCancelledError`. */
  preventDefault(): void;
  /** Delays processing until the promise settles. A rejection fails the export. */
  waitUntil(promise: Promise<unknown>): void;
}

export interface GridExportProgressEvent {
  readonly format: string;
  readonly processedRows: number;
  readonly totalRows: number;
  readonly percent: number;
  /** GRID-A20-F25 streaming exports: estimated time left, from the rate so far. */
  readonly etaMs?: number;
  /** GRID-A20-F25 streaming exports: bytes handed to the sink so far. */
  readonly bytesWritten?: number;
  readonly streaming?: boolean;
}

export interface GridExportCompleteEvent {
  readonly format: string;
  readonly scope: GridExportScope | undefined;
  readonly fileName: string;
  readonly output: string;
  readonly rowCount: number;
  readonly durationMs: number;
  readonly warnings: readonly ExportWarning[];
}

export class ExportCancelledError extends Error {
  override readonly name = 'ExportCancelledError';
  constructor(message = 'The export was cancelled by an exportStart listener.') {
    super(message);
  }
}

/** Default MIME types by format. `mimeType` in the options overrides them. */
export const exportMimeTypes: Readonly<Record<string, string>> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pdf: 'application/pdf',
  print: 'text/html;charset=utf-8',
  html: 'text/html;charset=utf-8',
};

export interface ExportProduced {
  readonly text?: string;
  readonly bytes?: Uint8Array<ArrayBuffer>;
  /** MIME type of a registry adapter; `options.mimeType` still wins. */
  readonly mimeType?: string;
  readonly fileName: string;
  readonly rowCount: number;
}

export interface ExportRequest {
  readonly format: string;
  readonly options: ExportStartOptions;
  /** Total rows to process, evaluated after `exportStart` so option edits count. */
  readonly totalRows: (options: ExportStartOptions) => number;
  readonly produce: (
    options: ExportStartOptions,
    warn: (code: string, columnId?: string) => void,
  ) => ExportProduced | Promise<ExportProduced>;
}

export interface ExportRunHost {
  /** @internal */
  readonly events: ReturnType<typeof createGridEvents>;
  /** Override for tests and non-DOM hosts. */
  readonly download?: (blob: Blob, fileName: string) => boolean;
  /** Override for tests: opens a preview tab; returns false when it was blocked. */
  readonly openTab?: (blob: Blob, fileName: string) => boolean;
}

/** Formats a browser can display; others fall back to a download. */
export const previewableFormats: ReadonlySet<string> = new Set(['pdf', 'html', 'print', 'json']);

/** Opens the blob in a new tab and releases it once the tab loaded (or after a minute). */
export function openBlobInTab(blob: Blob): boolean {
  if (typeof window === 'undefined' || typeof URL === 'undefined') return false;
  const url = URL.createObjectURL(blob);
  const tab = window.open(url, '_blank');
  const release = () => URL.revokeObjectURL(url);
  if (!tab) {
    release();
    return false;
  }
  tab.opener = null;
  tab.addEventListener('load', release, { once: true });
  setTimeout(release, 60_000);
  return true;
}

const chunkSize = 65_536;

function abortError(): Error {
  return new DOMException('The export was aborted.', 'AbortError');
}

/**
 * Triggers a download without popups: a detached anchor click, with the
 * object URL revoked on the next task. Returns false without a DOM.
 */
export function downloadBlob(blob: Blob, fileName: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined')
    return false;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return true;
}

function* textChunks(text: string): Generator<string> {
  for (let start = 0; start < text.length; ) {
    let end = Math.min(text.length, start + chunkSize);
    const last = text.charCodeAt(end - 1);
    if (end < text.length && last >= 0xd800 && last <= 0xdbff) end--;
    yield text.slice(start, end);
    start = end;
  }
}

export async function runExport(
  host: ExportRunHost,
  request: ExportRequest,
): Promise<ExportResult> {
  const began = performance.now();
  const options = { ...request.options };
  const { format } = request;
  const warnings: ExportWarning[] = [];
  let prevented = false;
  let scope = options.scope;
  const fail = (error: unknown): never => {
    const reason =
      options.signal?.aborted ||
      (error instanceof DOMException && error.name === 'AbortError')
        ? 'aborted'
        : error instanceof ExportCancelledError
          ? 'cancelled'
          : 'failed';
    const surfaced = reason === 'aborted' ? abortError() : error;
    host.events.emit('exportError', {
      error: surfaced,
      reason,
      format,
    });
    throw surfaced;
  };
  try {
    if (options.signal?.aborted) throw abortError();
    const pending: Promise<unknown>[] = [];
    const startEvent: GridExportStartEvent = {
      format,
      scope,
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
    const collected = host.events.emitCollect('exportStart', startEvent);
    if (collected.errors.length) throw collected.errors[0];
    await Promise.all([...pending, ...collected.pending]);
    if (prevented) throw new ExportCancelledError();
    if (options.signal?.aborted) throw abortError();
    scope = options.scope;

    const totalRows = request.totalRows(options);
    let lastPercent = -1;
    const publish = (processed: number, total: number) => {
      const percent = total ? Math.floor((processed / total) * 100) : 100;
      if (processed !== total && percent < lastPercent + 5) return;
      lastPercent = percent;
      host.events.emit('exportProgress', {
        format,
        processedRows: processed,
        totalRows: total,
        percent,
      });
    };
    const callerProgress = options.progress;
    options.progress = (processed, total) => {
      callerProgress?.(processed, total);
      publish(processed, total);
    };
    const produced = await request.produce(options, (code, columnId) => {
      warnings.push({ code, ...(columnId !== undefined && { columnId }) });
    });
    if (options.signal?.aborted) throw abortError();
    if (totalRows === 0) publish(0, 0);

    const mimeType = options.mimeType ??
      produced.mimeType ??
      exportMimeTypes[format] ?? 'application/octet-stream';
    const output = options.output ?? 'download';
    const payload: BlobPart =
      produced.bytes ?? (produced.text !== undefined ? produced.text : '');
    const build = () => new Blob([payload], { type: mimeType });
    const base = {
      fileName: produced.fileName,
      mimeType,
      rowCount: produced.rowCount,
    };
    let result: ExportResult;
    if (output === 'string') {
      if (produced.text === undefined) {
        throw new TypeError(
          `The "string" output is not available for the binary "${format}" format. Use "blob", "download" or "callback".`,
        );
      }
      result = { ...base, text: produced.text, warnings };
    } else if (output === 'callback') {
      const onChunk = options.onChunk;
      if (!onChunk)
        throw new TypeError('The "callback" output requires an onChunk function.');
      const chunks: (string | Uint8Array)[] = produced.bytes
        ? Array.from(
            { length: Math.max(1, Math.ceil(produced.bytes.length / chunkSize)) },
            (_, index) =>
              produced.bytes!.subarray(index * chunkSize, (index + 1) * chunkSize),
          )
        : [...textChunks(produced.text ?? '')];
      if (!chunks.length) chunks.push('');
      for (const [index, chunk] of chunks.entries()) {
        if (options.signal?.aborted) throw abortError();
        await onChunk(chunk, { index, last: index === chunks.length - 1 });
      }
      result = { ...base, warnings };
    } else if (output === 'blob') {
      result = { ...base, blob: build(), warnings };
    } else if (output === 'tab') {
      const blob = build();
      let shown = false;
      if (previewableFormats.has(format)) {
        shown = (host.openTab ?? openBlobInTab)(blob, produced.fileName);
        if (!shown) warnings.push({ code: 'popup-blocked' });
      } else warnings.push({ code: 'preview-unsupported' });
      if (!shown) {
        const downloaded = (host.download ?? downloadBlob)(blob, produced.fileName);
        if (!downloaded) warnings.push({ code: 'download-unavailable' });
      }
      result = { ...base, blob, warnings };
    } else {
      const blob = build();
      const downloaded = (host.download ?? downloadBlob)(blob, produced.fileName);
      if (!downloaded) warnings.push({ code: 'download-unavailable' });
      result = { ...base, blob, warnings };
    }
    host.events.emit('exportComplete', {
      format,
      scope,
      fileName: produced.fileName,
      output,
      rowCount: produced.rowCount,
      durationMs: Math.max(0, performance.now() - began),
      warnings,
    });
    return result;
  } catch (error) {
    return fail(error);
  }
}
