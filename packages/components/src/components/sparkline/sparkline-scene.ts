import type { PropertyValues } from 'lit';
import { createDownsampleSource, getDownsampled, fillMissing, readPoints, type WarSparklinePoint } from './sparkline-core.js';
import type { WarSparklineSeries, WarSparklineProgressDetail, WarSparklineMetrics } from './sparkline-types.js';
import { PALETTE, DASHES, SHAPES } from './sparkline-constants.js';
import type { SparklineHost } from './sparkline-host.js';
import type { WarSparkline } from './war-sparkline.js';

/** Reads, windows, fills and sorts the points of one series, then downsamples them when needed. @exception default-path */
function getSeriesPoints(
  host: SparklineHost,
  def: WarSparklineSeries,
  order: number,
): { all: WarSparklinePoint[]; points: WarSparklinePoint[]; total: number } {
  const raw = host.valueGetter ? host.valueGetter(def.data) : def.data;
  let all = readPoints(
    raw,
    {
      xField: host.xField,
      yField: host.yField,
      labelField: host.labelField,
    },
    host.categories,
  );
  const total = all.length;
  if (host.window) all = all.slice(host.window[0], host.window[1]);
  if (host.windowSize > 0) all = all.slice(-host.windowSize);
  all = fillMissing(
    all,
    host.connectNulls ? 'interpolate' : host.nullHandling,
  ).map((p, index) => ({ ...p, index }));
  if (host.xType === 'category') all = all.map((p) => ({ ...p, x: p.index }));
  else if (all.some((p, i) => i && p.x < all[i - 1]!.x))
    all = [...all]
      .sort((a, b) => a.x - b.x)
      .map((p, index) => ({ ...p, index }));
  const limit = host.maxPoints;
  let points = all;
  if (host.downsample && limit > 2 && all.length > limit)
    points = (
      host.workerPoints.get(order) ??
      (host.worker && typeof Worker === 'function'
        ? host.startWorker(order, all, limit)
        : getDownsampled(all, limit, host.downsampleMethod))
    ).map((p, index) => ({ ...p, index }));
  return { all, points, total };
}

/** Resolves the name, type, colour, dash and marker shape of one series. @exception default-path */
function resolveSeriesStyle(
  host: SparklineHost,
  def: WarSparklineSeries,
  order: number,
) {
  return {
    name: def.name ?? '',
    type: def.type ?? host.type,
    color:
      def.color ??
      (order === 0
        ? host.stroke || host.color || 'currentColor'
        : PALETTE[order % PALETTE.length]!),
    dash:
      def.dash ??
      (host.encodings
        ? (host.dashSet ?? DASHES)[order % (host.dashSet ?? DASHES).length]!
        : ''),
    shape:
      def.shape ??
      (host.encodings
        ? (host.markerShapes ?? SHAPES)[
            order % (host.markerShapes ?? SHAPES).length
          ]
        : undefined),
    tooltip: def.tooltip !== false,
  };
}

/** Executes build for WarSparkline. @exception default-path */
export function createModel(host: SparklineHost): void {
  const start = performance.now();
  const defs: WarSparklineSeries[] = host.series?.length
    ? host.series
    : [{ data: host.values ?? host.data }];
  let total = 0;
  host.model = defs.flatMap((def, order) => {
    if (def.hidden) return [];
    const { all, points, total: count } = getSeriesPoints(host, def, order);
    total += count;
    return [{ ...resolveSeriesStyle(host, def, order), all, points }];
  });
  host.metrics.data = performance.now() - start;
  host.metrics.points = total;
  host.metrics.drawn = host.model.reduce((n, s) => n + s.points.length, 0);
}

/** Executes startWorker for WarSparkline. */
export function createWorker(host: SparklineHost, order: number, points: WarSparklinePoint[], limit: number,): WarSparklinePoint[] {
  host.cancel();
  // The worker receives the same pure function, so both paths give equal results.
  const source = `${createDownsampleSource()}onmessage=(e)=>{const{points,max,method}=e.data;postMessage({done:0});const out=run(points,max,method);postMessage({done:1,out})}`;
  const url = URL.createObjectURL(
    new Blob([source], { type: 'text/javascript' }),
  );
  const worker = new Worker(url);
  let finish = () => {};
  const whenDone = new Promise<void>((resolve) => (finish = resolve));
  host.job = { worker, url, done: finish };
  host.working = whenDone;
  worker.onmessage = (event: MessageEvent) => {
    const { done, out } = event.data as {
      done: number;
      out?: WarSparklinePoint[];
    };
    host.emit<WarSparklineProgressDetail>('progress', { done, total: 1 });
    if (!out) return;
    host.workerPoints.set(order, out);
    host.cancel();
    host.requestUpdate('data');
  };
  worker.onerror = () => {
    host.workerPoints.set(
      order,
      getDownsampled(points, limit, host.downsampleMethod),
    );
    host.cancel();
    host.requestUpdate('data');
  };
  worker.postMessage({
    points: points.map((p) => ({ ...p, raw: null })),
    max: limit,
    method: host.downsampleMethod,
  });
  return [];
}

/** Executes cancel for WarSparkline. */
export function cancel(host: SparklineHost): void {
  if (!host.job) return;
  host.job.worker.terminate();
  URL.revokeObjectURL(host.job.url);
  host.job.done();
  host.job = undefined;
}

/** Executes whenIdle for WarSparkline. */
export async function whenIdle(host: SparklineHost): Promise<void> {
  for (let round = 0; round < 20; round++) {
    if (host.frame) {
      cancelAnimationFrame(host.frame);
      host.flush();
    }
    await host.working;
    await host.updateComplete;
    if (!host.job && !host.frame && !host.isUpdatePending) return;
  }
}

/** Executes checksum for WarSparkline. */
export function checksum(host: SparklineHost): string {
  let hash = 2166136261 ^ host.seed;
  const text = host.scene.shapes
    .map((s) => `${s.part}${s.d}${s.fill}${s.stroke}`)
    .join('|');
  for (let i = 0; i < text.length; i++)
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** Executes getMetrics for WarSparkline. */
export function getMetrics(host: SparklineHost): WarSparklineMetrics {
  return { ...host.metrics };
}

/** Executes willUpdate for WarSparkline. @exception default-path */
export function willUpdate(host: SparklineHost, changed: PropertyValues): void {
  const dataKeys = [
    'data',
    'values',
    'series',
    'maxPoints',
    'downsample',
    'downsampleMethod',
    'worker',
    'window',
    'windowSize',
    'nullHandling',
  ];
  if (dataKeys.some((key) => changed.has(key as keyof WarSparkline))) {
    // A worker result belongs to the data that produced it.
    if (!(changed.has('data') && changed.get('data') === undefined)) {
      host.cancel();
      host.workerPoints.clear();
    }
  }
  host.build();
  host.draw();
}

export { createModel as build };

export { createWorker as startWorker };
