import { treeCsvSerialize, type TreeCsvFormat } from '../../tree-io-core.js';
import type { TreeWorkerRequest } from '../../tree-io-worker.js';
import type { TreeExportOptions } from '../../tree-io.js';
import { TreeExportBuild } from './export-build.js';
import {
  createExportWorker,
  makeLocalRunner,
  wireExportWorker,
  type WorkerRun,
} from './export-worker-run.js';

/** Export base: runs serialization in a worker with a main-thread fallback. */
export class TreeExportWorker extends TreeExportBuild {
  protected wantsWorker(o: TreeExportOptions, rows: number): boolean {
    return (
      o.exportInWorker === true ||
      (o.exportInWorker === 'auto' && rows >= (o.workerThreshold ?? 50000))
    );
  }

  private workerSeq = 0;

  /**
   * Runs a request in a module worker. Falls back to the main thread when no
   * Worker exists, creation is blocked or the worker crashes; an aborted
   * signal terminates the worker and rejects as 'cancelled'.
   */
  protected runInWorker(
    req: TreeWorkerRequest extends infer R
      ? R extends { id: number }
        ? Omit<R, 'id'>
        : never
      : never,
    o: TreeExportOptions,
    warnings: string[],
  ): Promise<WorkerRun> {
    const id = ++this.workerSeq;
    const full = { ...req, id };
    const local = makeLocalRunner(full, warnings);
    const W = (globalThis as { Worker?: typeof Worker }).Worker;
    if (!o.exportWorkerFactory && !W)
      return Promise.resolve(
        local('worker unavailable; exported on the main thread'),
      );
    return new Promise((resolve, reject) => {
      let w: Worker;
      try {
        w = createExportWorker(o, W);
      } catch {
        resolve(local('worker blocked (CSP?); exported on the main thread'));
        return;
      }
      wireExportWorker(w, full, o, local, { resolve, reject });
    });
  }

  protected csvInWorker(
    matrix: unknown[][],
    fmt: TreeCsvFormat,
  ): Promise<{ text: string; worker: boolean }> {
    const local = () => ({
      text: treeCsvSerialize(matrix, fmt),
      worker: false,
    });
    const W = (globalThis as { Worker?: typeof Worker }).Worker;
    if (!W || typeof URL.createObjectURL !== 'function')
      return Promise.resolve(local());
    return new Promise((resolve) => {
      let w: Worker | undefined;
      try {
        const src = `const ser=${treeCsvSerialize.toString()};self.onmessage=(e)=>{self.postMessage(ser(e.data.m,e.data.f))};`;
        const url = URL.createObjectURL(
          new Blob([src], { type: 'text/javascript' }),
        );
        w = new W(url);
        const done = (r: { text: string; worker: boolean }) => {
          w?.terminate();
          URL.revokeObjectURL(url);
          resolve(r);
        };
        w.onmessage = (e: MessageEvent<string>) =>
          done({ text: e.data, worker: true });
        w.onerror = () => done(local());
        w.postMessage({ m: matrix, f: fmt });
      } catch {
        w?.terminate();
        resolve(local());
      }
    });
  }
}
