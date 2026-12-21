/** Large exports of `war-bar-chart`: chunked or worker serialisation with progress and cancel. */
import { toCsv } from './bar-chart-export.js';
import type { WarBarChartExport, WarBarChartRow } from './bar-chart-types.js';

export interface ExportProgress {
  exportId: string;
  loaded: number;
  total: number;
  phase: 'serialising' | 'assembling' | 'done';
}

export interface BigExportInput {
  exportId: string;
  header: string[];
  rows: readonly WarBarChartRow[];
  options: WarBarChartExport;
  signal: AbortSignal;
  onProgress: (progress: ExportProgress) => void;
  /** Same-origin worker script; without it a worker is built from a blob. */
  workerUrl?: string;
}

/** Longest time the main thread works before it yields, in milliseconds. */
const SLICE = 8;
/** Longest time between two progress events, in milliseconds. */
const EVERY = 250;

export const aborted = () => new DOMException('Export cancelled', 'AbortError');

const yieldNow = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** The worker: serialises row chunks to CSV text. Static source, no eval of data. */
export const workerSource = `
self.onmessage = (event) => {
  const { id, rows, delimiter, escapeFormulas } = event.data;
  const cell = (value) => {
    if (value === null || value === undefined) return '';
    let text = typeof value === 'number' ? String(value) : String(value);
    if (typeof value !== 'number' && escapeFormulas !== false && /^[=+\\-@\\t\\r]/.test(text)) text = "'" + text;
    return text.includes(delimiter) || /["\\r\\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
  };
  self.postMessage({ id, text: rows.map((row) => row.map(cell).join(delimiter)).join('\\r\\n') });
};`;

function startWorker(workerUrl: string | undefined): Worker | undefined {
  if (typeof Worker !== 'function') return undefined;
  try {
    if (workerUrl) return new Worker(workerUrl);
    const url = URL.createObjectURL(
      new Blob([workerSource], { type: 'text/javascript' }),
    );
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    return worker;
  } catch {
    return undefined;
  }
}

/** Sends one chunk of rows to the worker and resolves to its CSV text. */
function handleWorkerChunk(
  worker: Worker,
  signal: AbortSignal,
  message: {
    id: number;
    rows: unknown[][];
    delimiter: string;
    escapeFormulas: boolean | undefined;
  },
): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const done = (event: MessageEvent<{ text: string }>) =>
      resolve(event.data.text);
    worker.addEventListener('message', done, { once: true });
    worker.addEventListener(
      'error',
      () => reject(new Error('Export worker failed')),
      { once: true },
    );
    signal.addEventListener('abort', () => reject(aborted()), {
      once: true,
    });
    worker.postMessage(message);
  });
}

/** Creates a throttled progress reporter for one export. */
function createReporter(input: BigExportInput, total: number) {
  let lastReport = 0;
  return (loaded: number, phase: ExportProgress['phase'], force = false) => {
    const now = performance.now();
    if (!force && now - lastReport < EVERY / 2) return;
    lastReport = now;
    input.onProgress({ exportId: input.exportId, loaded, total, phase });
  };
}

/** Serialises rows to CSV in chunks. Resolves to a Blob assembled from parts. */
export async function createCsvLarge(
  input: BigExportInput,
): Promise<{ blob: Blob; worker: boolean }> {
  const { rows, options, signal } = input;
  const size = Math.max(1, options.chunkSize ?? 5000);
  const delimiter = options.delimiter ?? ',';
  const total = rows.length;
  const parts: BlobPart[] = [];
  const report = createReporter(input, total);
  const worker = options.useWorker
    ? startWorker(input.workerUrl ?? options.workerUrl)
    : undefined;
  const plain = { ...options, bom: false };
  if (options.bom) parts.push('﻿');
  parts.push(`${toCsv(input.header, [], plain)}`);
  let started = performance.now();
  report(0, 'serialising', true);
  try {
    for (let at = 0; at < total; at += size) {
      if (signal.aborted) throw aborted();
      const chunk = rows.slice(at, at + size);
      let text: string;
      if (worker) {
        text = await handleWorkerChunk(worker, signal, {
          id: at,
          rows: chunk.map((r) => [r.category, ...r.values]),
          delimiter,
          escapeFormulas: options.escapeFormulas,
        });
      } else text = toCsv([], chunk, plain).slice(2);
      parts.push(`\r\n${text}`);
      report(Math.min(total, at + size), 'serialising');
      if (!worker && performance.now() - started > SLICE) {
        await yieldNow();
        started = performance.now();
      }
    }
    report(total, 'assembling', true);
    const blob = new Blob(parts, { type: 'text/csv;charset=utf-8' });
    report(total, 'done', true);
    return { blob, worker: Boolean(worker) };
  } finally {
    worker?.terminate();
  }
}

export { createCsvLarge as exportCsvLarge };
