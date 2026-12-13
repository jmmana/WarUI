/**
 * Export worker protocol (A10-F21). The grid builds a plain snapshot on the
 * main thread (rows, cells and styles, no functions), and the worker turns it
 * into the file: CSV text, JSON text or an Excel workbook. `treeHandleExport`
 * is the same pure function the worker runs, so the result is identical with
 * and without a worker, and the main-thread fallback calls it directly.
 */
import {
  treeBuildXlsx,
  treeCsvSerialize,
  type TreeCsvFormat,
  type TreeXlsxSheet,
} from './tree-io-core.js';

export type TreeWorkerRequest =
  | { id: number; kind: 'csv'; matrix: unknown[][]; format: TreeCsvFormat }
  | { id: number; kind: 'json'; data: unknown; indent: number }
  | { id: number; kind: 'xlsx'; sheet: TreeXlsxSheet };

export type TreeWorkerResponse =
  | { id: number; ok: true; kind: 'csv' | 'json'; text: string }
  | {
      id: number;
      ok: true;
      kind: 'xlsx';
      bytes: Uint8Array;
      warnings: string[];
    }
  | { id: number; ok: false; error: string };

export function treeHandleExport(req: TreeWorkerRequest): TreeWorkerResponse {
  try {
    switch (req.kind) {
      case 'csv':
        return {
          id: req.id,
          ok: true,
          kind: 'csv',
          text: treeCsvSerialize(req.matrix, req.format),
        };
      case 'json':
        return {
          id: req.id,
          ok: true,
          kind: 'json',
          text: JSON.stringify(req.data, null, req.indent),
        };
      case 'xlsx': {
        const out = treeBuildXlsx(req.sheet);
        return {
          id: req.id,
          ok: true,
          kind: 'xlsx',
          bytes: out.bytes,
          warnings: out.warnings,
        };
      }
    }
  } catch (e) {
    return { id: req.id, ok: false, error: String((e as Error).message ?? e) };
  }
}

// Worker entry: runs only inside a dedicated worker, never on import.
const scope = globalThis as unknown as {
  WorkerGlobalScope?: unknown;
  onmessage: ((e: MessageEvent<TreeWorkerRequest>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};
if (typeof scope.WorkerGlobalScope !== 'undefined') {
  scope.onmessage = (e) => {
    const res = treeHandleExport(e.data);
    scope.postMessage(
      res,
      res.ok && res.kind === 'xlsx' ? [res.bytes.buffer as ArrayBuffer] : [],
    );
  };
}
