/** Data reduction of `war-bar-chart` large data: top N, crunching, virtual window. */
import {
  handleCrunch,
  computeCrunch,
  type CrunchResult,
} from './bar-chart-crunch.js';
import type { PerfController } from './bar-chart-perf.js';
import { computeTopN, rowsFrom, taskFor } from './bar-chart-perf-rules.js';

type Row = Record<string, unknown>;

/** Runs a crunch task here, or in a worker for large inputs. */
function computeTask(
  c: PerfController,
  task: Parameters<typeof computeCrunch>[0],
  count: number,
): CrunchResult | undefined {
  const worker = c.host.pipeline?.worker;
  if (!worker?.enabled || count < (worker.minRows ?? 5000))
    return computeCrunch(task);
  const key = JSON.stringify([
    task.op,
    count,
    c.host.chartWidth,
    c.dataVersion,
  ]);
  if (c.worked?.key === key) return c.worked.result;
  if (c.requested !== key) {
    c.requested = key;
    const started = performance.now();
    void handleCrunch(task, worker).then((result) => {
      c.worked = { key, result };
      c.cache = undefined;
      c.report('worker-task', {
        op: task.op,
        inWorker: result.inWorker,
        ms: performance.now() - started,
      });
      c.host.requestUpdate();
    });
  }
  return c.worked?.result;
}

/** Applies binning, decimation or level-of-detail to the rows. */
function applyCrunch(c: PerfController, source: Row[]): Row[] {
  const { categoryKey: category, valueKey: value } = c.host;
  const options = c.host.pipeline ?? {};
  const rows = source;
  const task = taskFor(
    options,
    options.binning || options.decimation || options.lod
      ? rows.map((r) => Number(r[value]) || 0)
      : [],
    c.host.chartWidth,
    rows.length,
  );
  if (!task) return rows;
  const result = computeTask(c, task, rows.length);
  // A short preview stands in while the worker runs.
  if (!result) return rows.slice(0, 100);
  if (task.op === 'group' && task.size !== c.level) {
    c.level = task.size;
    c.report('level-change', { size: task.size });
  } else if (task.op !== 'group')
    c.report(task.op === 'bin' ? 'bin' : 'decimate', {
      input: rows.length,
      output: result.values.length,
    });
  return rowsFrom(task, result, rows, category, value);
}

/** Keeps only the rows inside the virtual scroll window. */
function computeSliceWindow(c: PerfController, rows: Row[]): Row[] {
  const virtual = c.host.pipeline?.virtualization;
  if (!virtual?.enabled) return rows;
  const size = Math.max(
    1,
    Math.floor(c.host.chartWidth / (virtual.barBandSize ?? 32)),
  );
  const over = virtual.overscan ?? 0;
  c.offset = Math.max(0, Math.min(c.offset, rows.length - size));
  const start = Math.max(0, c.offset - over);
  const view = `${c.offset}:${size}`;
  if (view !== c.viewKey) {
    c.viewKey = view;
    c.report('virtual-range', {
      start: c.offset,
      end: c.offset + size,
      total: rows.length,
    });
  }
  return rows.slice(start, c.offset + size + over);
}

/** Reduces the source rows for the current width and pipeline options. */
export function computeRows(c: PerfController, source: Row[]): Row[] {
  const { categoryKey: category, valueKey: value } = c.host;
  let rows = source;
  const topN = c.host.pipeline?.topN;
  if (topN) {
    const result = computeTopN(rows, topN, category, value);
    rows = result.rows;
    if (result.merged) c.report('aggregate', { merged: result.merged });
  }
  rows = applyCrunch(c, rows);
  c.total = rows.length;
  return computeSliceWindow(c, rows);
}
