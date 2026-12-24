import {
  treeHandleExport,
  type TreeWorkerRequest,
  type TreeWorkerResponse,
} from '../../tree-io-worker.js';
import { TreeExportError, type TreeExportOptions } from '../../tree-io.js';

/** A worker request with its id already assigned. */
export type WorkerCall = TreeWorkerRequest;

/** Result of a worker run: the response and whether a worker produced it. */
export interface WorkerRun {
  res: Extract<TreeWorkerResponse, { ok: true }>;
  worker: boolean;
}

/** Makes the main-thread fallback that runs the request locally. */
export function makeLocalRunner(
  full: WorkerCall,
  warnings: string[],
): (note?: string) => WorkerRun {
  return (note) => {
    if (note) warnings.push(note);
    const res = treeHandleExport(full);
    if (!res.ok) throw new TreeExportError('worker-error', res.error);
    return { res, worker: false };
  };
}

/** Creates the module worker, from the options factory or the default URL. */
export function createExportWorker(o: TreeExportOptions): Worker {
  // Written this way so that bundlers find the worker and build it.
  return (
    o.exportWorkerFactory?.() ??
    new Worker(new URL('../../tree-io-worker.js', import.meta.url), {
      type: 'module',
    })
  );
}

/** Wires the worker messages, abort signal and crash fallback to a promise. */
export function wireExportWorker(
  w: Worker,
  full: WorkerCall,
  o: TreeExportOptions,
  local: (note?: string) => WorkerRun,
  settle: {
    resolve: (r: WorkerRun) => void;
    reject: (e: unknown) => void;
  },
): void {
  const { resolve, reject } = settle;
  const fail = (e: unknown) => {
    w.terminate();
    reject(e instanceof Error ? e : new Error(String(e)));
  };
  const onAbort = () =>
    fail(new TreeExportError('cancelled', 'export cancelled'));
  o.signal?.addEventListener('abort', onAbort, { once: true });
  const done = () => {
    o.signal?.removeEventListener('abort', onAbort);
    w.terminate();
  };
  w.onmessage = (e: MessageEvent<TreeWorkerResponse>) => {
    done();
    if (e.data.ok) resolve({ res: e.data, worker: true });
    else reject(new TreeExportError('worker-error', e.data.error));
  };
  w.onerror = () => {
    done();
    try {
      resolve(local('worker crashed; exported on the main thread'));
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
    }
  };
  if (o.signal?.aborted) onAbort();
  else w.postMessage(full);
}
