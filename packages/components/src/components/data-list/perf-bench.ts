import { percentile } from './perf-metrics.js';

// ------------------------------------------------------------------- harness

export interface WarDataListBenchResult {
  name: string;
  iterations: number;
  meanMs: number;
  p50Ms: number;
  p95Ms: number;
  maxMs: number;
}


export function benchmark(
  name: string,
  run: () => void,
  options: { iterations?: number; warmup?: number; now?: () => number } = {},
): WarDataListBenchResult {
  const now = options.now ?? (() => performance.now());
  const iterations = options.iterations ?? 20;
  for (let i = 0; i < (options.warmup ?? 2); i++) run();
  const samples: number[] = [];
  for (let i = 0; i < iterations; i++) {
    const start = now();
    run();
    samples.push(now() - start);
  }
  return {
    name,
    iterations,
    meanMs: samples.reduce((a, b) => a + b, 0) / samples.length,
    p50Ms: percentile(samples, 50),
    p95Ms: percentile(samples, 95),
    maxMs: Math.max(...samples),
  };
}


export function compareToBaseline(
  results: readonly WarDataListBenchResult[],
  baseline: Record<string, number>,
  tolerance = 0.2,
): { name: string; regression: boolean; ratio: number }[] {
  return results.map((r) => {
    const base = baseline[r.name];
    const ratio = base ? r.p50Ms / base : 1;
    return { name: r.name, regression: ratio > 1 + tolerance, ratio };
  });
}


/** Starts a Worker from the function source, or returns undefined when it cannot. */
function spawnWorker(fn: (arg: never) => unknown): { worker: Worker; url: string } | undefined {
  try {
    const url = URL.createObjectURL(
      new Blob(
        [
          `self.onmessage=e=>{try{self.postMessage({ok:(${fn.toString()})(e.data)})}catch(x){self.postMessage({err:String(x)})}}`,
        ],
        { type: 'text/javascript' },
      ),
    );
    return { worker: new Worker(url), url };
  } catch {
    return undefined;
  }
}

/** Runs a pure function in a Worker built from its source, falling back to the main thread. */
export function runInWorker<A, R>(
  fn: (arg: A) => R,
  arg: A,
  options: { signal?: AbortSignal; useWorker?: boolean } = {},
): Promise<R> {
  const direct = () => Promise.resolve().then(() => fn(arg));
  if (options.signal?.aborted)
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  if (
    options.useWorker === false ||
    typeof Worker === 'undefined' ||
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    !URL.createObjectURL
  )
    return direct();
  return new Promise<R>((resolve, reject) => {
    const spawned = spawnWorker(fn);
    if (!spawned) {
      direct().then(resolve, reject);
      return;
    }
    const { worker, url } = spawned;
    const finish = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };
    options.signal?.addEventListener('abort', () => {
      finish();
      reject(new DOMException('Aborted', 'AbortError'));
    });
    worker.onmessage = (event: MessageEvent<{ ok?: R; err?: string }>) => {
      finish();
      if (event.data.err) reject(new Error(event.data.err));
      else resolve(event.data.ok as R);
    };
    worker.onerror = () => {
      finish();
      direct().then(resolve, reject);
    };
    worker.postMessage(arg);
  });
}
