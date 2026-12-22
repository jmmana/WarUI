/** Mode choice, data reductions, transactions and budget comparison. */
import {
  computeCrunch,
  type CrunchResult,
  type CrunchTask,
} from './bar-chart-crunch.js';
import type {
  WarBarChartBenchmarkResult,
  WarBarChartBenchmarkScenario,
  WarBarChartCapabilities,
  WarBarChartColumns,
  WarBarChartDataPipeline,
  WarBarChartPerformance,
  WarBarChartRenderMode,
  WarBarChartTransaction,
} from './bar-chart-perf-types.js';

export function detect(): WarBarChartCapabilities {
  const canvas =
    typeof CanvasRenderingContext2D !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined';
  return {
    canvas,
    webgl: typeof WebGL2RenderingContext !== 'undefined',
    worker: typeof Worker !== 'undefined',
    offscreen: typeof OffscreenCanvas !== 'undefined',
    deviceMemory:
      (globalThis.navigator as { deviceMemory?: number } | undefined)
        ?.deviceMemory ?? 4,
  };
}

/** The wanted mode, walked down the chain until one is supported. */
export function chooseMode(
  options: WarBarChartPerformance,
  bars: number,
  can: WarBarChartCapabilities,
): { wanted: WarBarChartRenderMode; mode: WarBarChartRenderMode } {
  const { renderMode = 'svg', renderModeThresholds: at = {} } = options;
  const wanted =
    renderMode !== 'auto'
      ? renderMode
      : bars >= (at.webgl ?? 20_000)
        ? 'webgl'
        : bars >= (at.canvas ?? 1000)
          ? 'canvas'
          : 'svg';
  const chain = options.fallbackChain ?? ['webgl', 'canvas', 'svg'];
  const rest = chain.slice(Math.max(0, chain.indexOf(wanted)));
  const mode =
    rest.find((m) => m === 'svg' || (m === 'webgl' ? can.webgl : can.canvas)) ??
    'svg';
  return { wanted, mode };
}

export function applyTransaction(
  rows: readonly unknown[],
  change: WarBarChartTransaction,
  id: (row: unknown) => string,
) {
  const removed = new Set((change.remove ?? []).map(id));
  const updates = new Map((change.update ?? []).map((r) => [id(r), r]));
  let updated = 0;
  const next = rows.flatMap((row) => {
    const key = id(row);
    if (removed.has(key)) return [];
    const patch = updates.get(key);
    if (patch === undefined) return [row];
    updated += 1;
    return [patch];
  });
  const gone = rows.length - next.length;
  next.push(...(change.add ?? []));
  return {
    rows: next,
    added: change.add?.length ?? 0,
    updated,
    removed: gone,
  };
}

export const isColumns = (data: unknown): data is WarBarChartColumns =>
  ArrayBuffer.isView((data as WarBarChartColumns | undefined)?.values);

export function fromColumns(
  data: WarBarChartColumns,
  categoryKey: string,
  valueKey: string,
): Record<string, unknown>[] {
  return Array.from({ length: data.values.length }, (_, i) => {
    const code = data.categoryCodes?.[i] ?? i;
    return {
      [categoryKey]: data.categoryDictionary?.[code] ?? String(code),
      [valueKey]: data.values[i],
    };
  });
}

type Row = Record<string, unknown>;

/** Computes the top n. */
export function computeTopN(
  rows: Row[],
  options: NonNullable<WarBarChartDataPipeline['topN']>,
  category: string,
  value: string,
): { rows: Row[]; merged: number } {
  if (rows.length <= options.count) return { rows, merged: 0 };
  const sorted = [...rows].sort((a, b) => Number(b[value]) - Number(a[value]));
  const top = sorted.slice(0, options.count);
  const rest = sorted.slice(options.count).map((r) => Number(r[value]) || 0);
  if (options.sortBy === 'category')
    top.sort((a, b) => String(a[category]).localeCompare(String(b[category])));
  const [other] = computeCrunch({
    op: 'group',
    values: rest,
    size: rest.length,
    reducer: options.reducer ?? 'sum',
  }).values;
  return {
    rows: [
      ...top,
      { [category]: options.otherLabel ?? 'Other', [value]: other },
    ],
    merged: rest.length,
  };
}

/** The reduction task a pipeline asks for, if any. */
export function taskFor(
  options: WarBarChartDataPipeline,
  values: number[],
  width: number,
  visible: number,
): CrunchTask | undefined {
  if (options.binning) return { op: 'bin', values, ...options.binning };
  const { lod, decimation } = options;
  if (lod) {
    // The finest level that keeps bars at least 8px wide.
    const levels = [...lod.levels].sort((a, b) => a - b);
    const size =
      levels.find((l) => visible / l <= width / 8) ?? levels.at(-1) ?? 1;
    return { op: 'group', values, size, reducer: lod.reducer ?? 'sum' };
  }
  const columns = Math.max(
    1,
    Math.floor(width / (decimation?.minBarWidth ?? 2)),
  );
  if (decimation?.enabled && values.length > columns)
    return { op: 'decimate', values, columns: Math.ceil(columns / 2) };
  return undefined;
}

export function rowsFrom(
  task: CrunchTask,
  result: CrunchResult,
  source: Row[],
  category: string,
  value: string,
): Row[] {
  return result.values.map((v, i) => {
    const from = result.from[i]!;
    const to = result.to[i]!;
    const name =
      task.op === 'bin'
        ? `${+from.toFixed(2)}–${+to.toFixed(2)}`
        : task.op === 'decimate' || from === to
          ? String(source[from]?.[category])
          : `${String(source[from]?.[category])}–${String(source[to]?.[category])}`;
    return { [category]: name, [value]: v };
  });
}

/** Indexes of the labels that fit without touching. */
export function visibleLabels(
  labels: { name: string; at: number; size: number }[],
  minGap = 4,
  priority: string[] = [],
): Set<number> {
  const rank = (name: string) => {
    const i = priority.indexOf(name);
    return i < 0 ? priority.length : i;
  };
  const order = labels
    .map((_, i) => i)
    .sort((a, b) => rank(labels[a]!.name) - rank(labels[b]!.name) || a - b);
  const kept = new Set<number>();
  const taken: [number, number][] = [];
  for (const i of order) {
    const { at, size } = labels[i]!;
    const from = at - size / 2 - minGap / 2;
    const to = at + size / 2 + minGap / 2;
    if (taken.some(([a, b]) => from < b && to > a)) continue;
    taken.push([from, to]);
    kept.add(i);
  }
  return kept;
}

export const benchmarkScenarios: readonly WarBarChartBenchmarkScenario[] = [
  { id: 'render-100', kind: 'render', bars: 100, mode: 'svg', budgetMs: 100 },
  { id: 'update-100', kind: 'update', bars: 100, mode: 'svg', budgetMs: 80 },
  { id: 'hover-500', kind: 'hover', bars: 500, mode: 'canvas', budgetMs: 16 },
  { id: 'zoom-500', kind: 'zoom', bars: 500, mode: 'svg', budgetMs: 250 },
  { id: 'stream-100', kind: 'stream', bars: 100, mode: 'svg', budgetMs: 500 },
  {
    id: 'render-10k',
    kind: 'render',
    bars: 10_000,
    mode: 'canvas',
    budgetMs: 800,
  },
];

/** Results that exceed their budget by more than the tolerance. */
export function regressions(
  results: readonly WarBarChartBenchmarkResult[],
  budgets: Record<string, number> = {},
  tolerance = 0.1,
): string[] {
  return results.flatMap((r) => {
    const budget = budgets[r.id] ?? r.budgetMs;
    return r.ms > budget * (1 + tolerance)
      ? [`${r.id}: ${r.ms.toFixed(1)}ms over ${budget}ms`]
      : [];
  });
}

export { computeTopN as reduceTopN };
