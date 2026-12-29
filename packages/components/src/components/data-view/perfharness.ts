import { registerDataViewFeatures } from './features.js';

type Item = Record<string, unknown>;

export interface WarDataViewTransaction {
  add?: Item[];
  update?: Item[];
  remove?: (string | number)[];
}

export interface WarDataViewFrameStats {
  frames: number;
  mean: number;
  p95: number;
  max: number;
  over16: number;
}

interface PerfHost extends HTMLElement {
  keyField?: string;
  data?: Item[];
  emit?(name: string, detail: unknown): void;
}

/** Applies add, update and remove operations by key, keeping the order. */
export function applyTransaction(
  host: PerfHost,
  transaction: WarDataViewTransaction,
): { added: number; updated: number; removed: number } {
  const field = host.keyField ?? 'id';
  const removed = new Set(transaction.remove ?? []);
  const updates = new Map(
    (transaction.update ?? []).map((item) => [item[field], item]),
  );
  let updated = 0;
  let dropped = 0;
  const next: Item[] = [];
  for (const item of host.data ?? []) {
    const key = item[field] as string | number;
    if (removed.has(key)) {
      dropped++;
      continue;
    }
    const patch = updates.get(key);
    if (patch) {
      updated++;
      next.push({ ...item, ...patch });
    } else next.push(item);
  }
  next.push(...(transaction.add ?? []));
  host.data = next;
  const applied = {
    added: transaction.add?.length ?? 0,
    updated,
    removed: dropped,
  };
  host.emit?.('transaction-applied', applied);
  return applied;
}

/** Collects frame durations; the stats stay local and never leave the page. */
export class FrameStats {
  private readonly samples: number[] = [];

  record(ms: number): void {
    this.samples.push(ms);
  }

  reset(): void {
    this.samples.length = 0;
  }

  summary(): WarDataViewFrameStats {
    const sorted = [...this.samples].sort((a, b) => a - b);
    const n = sorted.length;
    if (!n) return { frames: 0, mean: 0, p95: 0, max: 0, over16: 0 };
    return {
      frames: n,
      mean: sorted.reduce((a, b) => a + b, 0) / n,
      p95: sorted[Math.min(n - 1, Math.ceil(n * 0.95) - 1)]!,
      max: sorted[n - 1]!,
      over16: sorted.filter((ms) => ms > 16.7).length,
    };
  }
}

const yieldToUi = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

/** Merges two sorted runs, pausing every `slice` steps. */
async function mergeRuns<T>(
  a: T[],
  b: T[],
  compare: (a: T, b: T) => number,
  slice: number,
  pause: (started: number) => Promise<void>,
): Promise<T[]> {
  const out: T[] = [];
  let i = 0;
  let j = 0;
  let started = performance.now();
  let steps = 0;
  while (i < a.length || j < b.length) {
    out.push(
      j >= b.length || (i < a.length && compare(a[i]!, b[j]!) <= 0)
        ? a[i++]!
        : b[j++]!,
    );
    if (++steps % slice === 0) {
      await pause(started);
      started = performance.now();
    }
  }
  return out;
}

/**
 * Sorts a large array without a long task: chunks are sorted one at a time
 * and merged in slices, yielding to the event loop between slices.
 */
export async function chunkedSort<T>(
  items: readonly T[],
  compare: (a: T, b: T) => number,
  options: { chunk?: number; slice?: number } = {},
): Promise<{ sorted: T[]; longestSlice: number; yields: number }> {
  const chunk = Math.max(1, options.chunk ?? 20000);
  const slice = Math.max(1, options.slice ?? 50000);
  let longest = 0;
  let yields = 0;
  const pause = async (started: number): Promise<void> => {
    longest = Math.max(longest, performance.now() - started);
    yields++;
    await yieldToUi();
  };
  let runs: T[][] = [];
  for (let i = 0; i < items.length; i += chunk) {
    const started = performance.now();
    runs.push(items.slice(i, i + chunk).sort(compare));
    await pause(started);
  }
  while (runs.length > 1) {
    const merged: T[][] = [];
    for (let r = 0; r < runs.length; r += 2) {
      const a = runs[r]!;
      const b = runs[r + 1];
      if (!b) {
        merged.push(a);
        continue;
      }
      const out = await mergeRuns(a, b, compare, slice, pause);
      merged.push(out);
    }
    runs = merged;
  }
  return { sorted: runs[0] ?? [], longestSlice: longest, yields };
}

/** True when the node count stays within ±tolerance of the baseline. */
export const domBounded = (counts: number[], tolerance = 0.05): boolean => {
  if (!counts.length) return true;
  const base = counts[0]!;
  return counts.every((n) => Math.abs(n - base) <= base * tolerance);
};

registerDataViewFeatures({ applyTransaction });
