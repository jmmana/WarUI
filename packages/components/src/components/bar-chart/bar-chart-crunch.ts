/**
 * Heavy data reductions. `crunch` is self-contained, with no imports or outer
 * names, so its source can run inside a web worker.
 */
export type CrunchTask =
  | {
      op: 'bin';
      values: number[];
      strategy?: string;
      count?: number;
      width?: number;
      edges?: number[];
      domain?: [number, number];
    }
  | { op: 'decimate'; values: number[]; columns: number }
  | { op: 'group'; values: number[]; size: number; reducer: string };

export interface CrunchResult {
  values: number[];
  /** Lower edge, upper edge or source index of each output value. */
  from: number[];
  to: number[];
}

type DecimateTask = Extract<CrunchTask, { op: 'decimate' }>;
type GroupTask = Extract<CrunchTask, { op: 'group' }>;
type BinTask = Extract<CrunchTask, { op: 'bin' }>;

/** Keeps the minimum and maximum of each pixel column. Self-contained for workers. */
function computeValues(task: DecimateTask): CrunchResult {
  const out: CrunchResult = { values: [], from: [], to: [] };
  const values = task.values;
  // Two bars per pixel column: its minimum and maximum, in data order.
  const size = Math.max(1, Math.ceil(values.length / task.columns));
  for (let start = 0; start < values.length; start += size) {
    let low = start;
    let high = start;
    const end = Math.min(values.length, start + size);
    for (let i = start + 1; i < end; i++) {
      if (values[i]! < values[low]!) low = i;
      if (values[i]! > values[high]!) high = i;
    }
    const keep =
      low === high ? [low] : [Math.min(low, high), Math.max(low, high)];
    for (const i of keep) {
      out.values.push(values[i]!);
      out.from.push(i);
      out.to.push(end - 1);
    }
  }
  return out;
}

/** Reduces fixed-size groups to one value each. Self-contained for workers. */
function computeGroupedValues(task: GroupTask): CrunchResult {
  const out: CrunchResult = { values: [], from: [], to: [] };
  const values = task.values;
  for (let start = 0; start < values.length; start += task.size) {
    const part = values.slice(start, start + task.size);
    const sum = part.reduce((a, b) => a + b, 0);
    out.values.push(
      task.reducer === 'max'
        ? part.reduce((a, b) => Math.max(a, b), -Infinity)
        : task.reducer === 'mean'
          ? sum / part.length
          : sum,
    );
    out.from.push(start);
    out.to.push(start + part.length - 1);
  }
  return out;
}

/** Counts values into histogram bins. Self-contained for workers. */
function computeBinnedValues(task: BinTask): CrunchResult {
  const out: CrunchResult = { values: [], from: [], to: [] };
  const sorted = Float64Array.from(task.values).sort();
  const n = sorted.length;
  const min = task.domain ? task.domain[0] : (sorted[0] ?? 0);
  const max = task.domain ? task.domain[1] : (sorted[n - 1] ?? 1);
  let edges = task.strategy === 'edges' ? task.edges : undefined;
  if (!edges) {
    let count = task.count || 10;
    if (task.strategy === 'sturges') count = Math.ceil(Math.log2(n || 1)) + 1;
    let width = (max - min) / count || 1;
    if (task.strategy === 'width' && task.width) width = task.width;
    if (task.strategy === 'freedman-diaconis') {
      const spread =
        (sorted[Math.floor(n * 0.75)] ?? 0) -
        (sorted[Math.floor(n * 0.25)] ?? 0);
      width = (2 * spread) / Math.cbrt(n || 1) || width;
    }
    count = Math.max(1, Math.ceil((max - min) / width - 1e-9));
    edges = Array.from({ length: count + 1 }, (_, i) => min + i * width);
  }
  for (let i = 0; i < edges.length - 1; i++) {
    out.values.push(0);
    out.from.push(edges[i]!);
    out.to.push(edges[i + 1]!);
  }
  const last = edges.length - 1;
  for (const value of sorted) {
    if (value < edges[0]! || value > edges[last]!) continue;
    let i = 0;
    while (i < last - 1 && value >= edges[i + 1]!) i++;
    out.values[i]! += 1;
  }
  return out;
}

/** The reduction of each operation; every one is self-contained for workers. */
const OPERATIONS = {
  decimate: computeValues,
  group: computeGroupedValues,
  bin: computeBinnedValues,
} as const;

/** Reduces data with the operation named by the task. */
export function computeCrunch(task: CrunchTask): CrunchResult {
  return (OPERATIONS[task.op] as (task: CrunchTask) => CrunchResult)(task);
}

/** Runs a task in a worker, or here when that is not possible. */
export async function handleCrunch(
  task: CrunchTask,
  options: { url?: string; timeout?: number } = {},
): Promise<CrunchResult & { inWorker: boolean }> {
  const local = () => ({ ...computeCrunch(task), inWorker: false });
  if (typeof Worker === 'undefined') return local();
  let worker: Worker;
  let blob = '';
  try {
    if (!options.url)
      blob = URL.createObjectURL(
        new Blob(
          [
            `onmessage=(e)=>postMessage((${OPERATIONS[task.op].toString()})(e.data))`,
          ],
          { type: 'text/javascript' },
        ),
      );
    worker = new Worker(options.url ?? blob);
  } catch {
    return local();
  }
  return new Promise((resolve) => {
    const done = (result: CrunchResult & { inWorker: boolean }) => {
      clearTimeout(timer);
      worker.terminate();
      if (blob) URL.revokeObjectURL(blob);
      resolve(result);
    };
    const timer = setTimeout(() => done(local()), options.timeout ?? 5000);
    worker.onmessage = (event: MessageEvent<CrunchResult>) =>
      done({ ...event.data, inWorker: true });
    worker.onerror = () => done(local());
    worker.postMessage(task);
  });
}

export { computeCrunch as crunch, handleCrunch as runCrunch };
