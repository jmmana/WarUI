/** The long export: retries, a yield that hidden tabs do not slow down, and CSV written part by part. */
import { createCsvWorker } from './exportcsv-worker.js';
import { getCsvField, type ExportTable, type WarDataViewCsvOptions } from './exportdata-csv.js';
import { emitMessage } from './statesay.js';
import type { WarDataViewExportSource } from './exportdata-json.js';

export interface WarDataViewExportRetry {
  /** Tries of one part, the first included; 1. */
  attempts?: number;
  delayMs?: number;
}

/** Lets input and drawing run. A message is not throttled in a hidden tab, as timers are. */
export function createPause(): Promise<void> {
  if (typeof MessageChannel === 'undefined') return new Promise((resolve) => setTimeout(resolve, 0));
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      resolve();
    };
    channel.port2.postMessage(0);
  });
}

/** `work`, or a rejection as soon as the export is cancelled, whatever the source does. */
function createCancellable<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const stop = (): void => reject(new DOMException('Export cancelled', 'AbortError'));
    if (signal.aborted) return stop();
    signal.addEventListener('abort', stop, { once: true });
    work.then(resolve, reject).finally(() => signal.removeEventListener('abort', stop));
  });
}

/** One part of the source, tried as often as `retry` says. */
export async function getSourcePart(
  source: WarDataViewExportSource,
  range: { start: number; end: number; signal: AbortSignal },
  retry: WarDataViewExportRetry = {},
): Promise<Record<string, unknown>[]> {
  for (let attempt = 1; ; attempt++)
    try {
      return await createCancellable(source.fetchForExport(range), range.signal);
    } catch (error) {
      if (range.signal.aborted || attempt >= (retry.attempts ?? 1)) throw error;
      await createCancellable(new Promise((resolve) => setTimeout(resolve, retry.delayMs ?? 500)), range.signal);
    }
}

/**
 * Builds the CSV text as the parts arrive. With `writable` each part goes there
 * and nothing is kept, so memory does not grow with the export.
 */
export function createCsvSink(
  csv: WarDataViewCsvOptions = {},
  writable?: WritableStream<string>,
  useWorker?: boolean,
) {
  const eol = csv.lineEnding ?? '\r\n';
  const writer = writable?.getWriter();
  // Appended part by part: joining at the end makes one large allocation that stops the page.
  let kept = '';
  let isFirst = true;
  const write = async (text: string): Promise<void> => {
    if (writer) await writer.write(text);
    else kept += text;
  };
  const getLine = (row: unknown[]): string => row.map((cell) => getCsvField(cell, csv)).join(csv.delimiter ?? ',');
  const getLines = (rows: unknown[][]): string[] => rows.map(getLine);
  const worker = useWorker ? createCsvWorker(csv, getLines) : undefined;
  return {
    async write(part: ExportTable): Promise<void> {
      const lines = worker ? await worker.getLines(part.rows) : getLines(part.rows);
      if (isFirst) lines.unshift(getLine(part.headers));
      if (!lines.length) return;
      await write(`${isFirst ? (csv.bom ? '\uFEFF' : '') : eol}${lines.join(eol)}`);
      isFirst = false;
    },
    async close(): Promise<string> {
      worker?.stop();
      await writer?.close();
      return kept;
    },
    async abort(): Promise<void> {
      worker?.stop();
      await writer?.abort();
    },
  };
}

/** Says each quarter of the way once, and tells how long is left. */
export function createProgress(host: Parameters<typeof emitMessage>[0] & { emit(name: string, detail: unknown): void }) {
  const began = Date.now();
  let said = 0;
  return (done: number, total: number): void => {
    const share = total ? done / total : 1;
    const remainingMs = share ? Math.round(((Date.now() - began) * (1 - share)) / share) : undefined;
    host.emit('export-progress', { done, total, remainingMs });
    const quarter = Math.floor(share * 4) * 25;
    if (quarter <= said || quarter >= 100) return;
    said = quarter;
    emitMessage(host, 'exportProgress', 'Export {n}% done', { n: quarter });
  };
}
