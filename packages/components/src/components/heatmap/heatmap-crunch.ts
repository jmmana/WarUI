/** Heavy binning and aggregation that can run in a worker. The function is self-contained on purpose. */
export interface CrunchTask {
  xs: number[];
  ys: number[];
  values?: number[];
  binsX: number;
  binsY: number;
  combine: 'sum' | 'mean' | 'count' | 'max' | 'min';
}
export interface CrunchResult {
  grid: (number | null)[][];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** Runs inside a worker as well, so it may only use its own scope. */
/** Computes min/max bounds for x and y coordinate arrays. */
function computeCrunchBounds(xs: readonly number[], ys: readonly number[]) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]!;
    const y = ys[i]!;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY };
}

export function crunchSource(
  task: CrunchTask,
  report: (done: number) => void,
): CrunchResult {
  const { xs, ys, values, binsX, binsY, combine } = task;
  const { minX, maxX, minY, maxY } = computeCrunchBounds(xs, ys);
  const sums = Array.from({ length: binsY }, () =>
    new Array<number>(binsX).fill(0),
  );
  const counts = Array.from({ length: binsY }, () =>
    new Array<number>(binsX).fill(0),
  );
  const extreme = Array.from({ length: binsY }, () =>
    new Array<number>(binsX).fill(NaN),
  );
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const chunk = Math.max(1, Math.floor(xs.length / 20));
  for (let i = 0; i < xs.length; i++) {
    const cx = Math.min(
      binsX - 1,
      Math.floor(((xs[i]! - minX) / spanX) * binsX),
    );
    const cy = Math.min(
      binsY - 1,
      Math.floor(((ys[i]! - minY) / spanY) * binsY),
    );
    const v = values ? values[i]! : 1;
    sums[cy]![cx]! += v;
    counts[cy]![cx]! += 1;
    const e = extreme[cy]![cx]!;
    if (Number.isNaN(e) || (combine === 'max' ? v > e : v < e))
      extreme[cy]![cx] = v;
    if (i % chunk === 0) report(i / xs.length);
  }
  const grid = sums.map((row, y) =>
    row.map((sum, x) => {
      const n = counts[y]![x]!;
      if (!n) return null;
      if (combine === 'sum') return sum;
      if (combine === 'count') return n;
      if (combine === 'mean') return sum / n;
      return extreme[y]![x]!;
    }),
  );
  report(1);
  return { grid, minX, maxX, minY, maxY };
}

export interface CrunchJob {
  promise: Promise<CrunchResult & { inWorker: boolean }>;
  cancel(): void;
}

/** Starts the task in a worker, or on the main thread when workers are missing or `worker` is false. */
/** Launches a Blob Web Worker for crunchSource, returning a cancel callback or null if unavailable. */
function startCrunchWorker(
  task: CrunchTask,
  onProgress: ((fraction: number) => void) | undefined,
  resolve: (value: CrunchResult & { inWorker: boolean }) => void,
  reject: (reason?: unknown) => void,
  fallback: () => void,
): (() => void) | null {
  let url = '';
  let worker: Worker;
  try {
    url = URL.createObjectURL(
      new Blob(
        [`const computeCrunchBounds=${computeCrunchBounds.toString()};const run=${crunchSource.toString()};onmessage=(e)=>{const r=run(e.data,(f)=>postMessage({progress:f}));postMessage({result:r})}`],
        { type: 'text/javascript' },
      ),
    );
    worker = new Worker(url);
  } catch {
    return null;
  }
  const cleanup = () => { worker.terminate(); URL.revokeObjectURL(url); };
  worker.onmessage = (event: MessageEvent<{ progress?: number; result?: CrunchResult }>) => {
    if (event.data.progress !== undefined) onProgress?.(event.data.progress);
    if (event.data.result) { cleanup(); resolve({ ...event.data.result, inWorker: true }); }
  };
  worker.onerror = () => { cleanup(); fallback(); };
  worker.postMessage(task);
  return () => { cleanup(); reject(new DOMException('Cancelled', 'AbortError')); };
}

export function runCrunch(
  task: CrunchTask,
  options: { worker: boolean; onProgress?: (fraction: number) => void },
): CrunchJob {
  let cancelled = false;
  let stop = () => {};
  const promise = new Promise<CrunchResult & { inWorker: boolean }>(
    (resolve, reject) => {
      stop = () => reject(new DOMException('Cancelled', 'AbortError'));
      const local = () => {
        // Main thread: yield once so a progress bar can paint, then compute.
        setTimeout(() => {
          if (cancelled) return;
          resolve({
            ...crunchSource(task, (f) => options.onProgress?.(f)),
            inWorker: false,
          });
        }, 0);
      };
      if (!options.worker || typeof Worker === 'undefined') return local();
      const cancelWorker = startCrunchWorker(task, options.onProgress, resolve, reject, local);
      if (!cancelWorker) return local();
      stop = cancelWorker;
    },
  );
  return {
    promise,
    cancel() {
      cancelled = true;
      stop();
    },
  };
}
