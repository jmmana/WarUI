/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
/** Chart points of a tooltip: validation, sampling, windowing and nearest lookup. */
import {
  nearestTooltipPoint,
  type WarTooltipChartPoint,
} from '../tooltip-integration.js';
import type { WarTooltipSummary } from '../tooltip-reliability.js';
import { parsePositiveInteger } from '../tooltip-parse-positive-integer.js';

type Rel = Record<string, any>;

const isPoint = (point: unknown): point is WarTooltipChartPoint => {
  const p = point as WarTooltipChartPoint | null;
  return (
    !!p &&
    typeof p === 'object' &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x >= 0 &&
    p.x <= 1 &&
    p.y >= 0 &&
    p.y <= 1
  );
};

function stride(
  points: readonly WarTooltipChartPoint[],
  max: number,
): WarTooltipChartPoint[] {
  if (max <= 1) return points.slice(0, max);
  const step = (points.length - 1) / (max - 1);
  return Array.from(
    { length: max },
    (_, index) => points[Math.round(index * step)]!,
  );
}

/** Nearest point in an x-sorted list, scanning only the neighbourhood of x. */
function windowedNearest(
  sorted: readonly WarTooltipChartPoint[],
  x: number,
  y: number,
  bounds: Pick<DOMRect, 'width' | 'height'>,
): WarTooltipChartPoint | undefined {
  const fraction = x / bounds.width;
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (sorted[mid]!.x < fraction) low = mid + 1;
    else high = mid;
  }
  let best: WarTooltipChartPoint | undefined;
  let distance = Infinity;
  const test = (index: number): boolean => {
    const point = sorted[index];
    if (!point) return false;
    if (Math.abs(point.x * bounds.width - x) >= distance) return false;
    const next = Math.hypot(
      point.x * bounds.width - x,
      point.y * bounds.height - y,
    );
    if (next < distance) {
      best = point;
      distance = next;
    }
    return true;
  };
  for (let left = low - 1, right = low; left >= 0 || right < sorted.length;) {
    const a = left >= 0 && test(left);
    const b = right < sorted.length && test(right);
    left = a ? left - 1 : -1;
    right = b ? right + 1 : sorted.length;
  }
  return best;
}


interface Built {
  raw: unknown;
  length: number;
  max: number;
  method: string;
  ready: boolean;
  windowing: boolean;
  shown: WarTooltipChartPoint[];
  sorted: WarTooltipChartPoint[];
  summary: WarTooltipSummary;
}

const caches = new WeakMap<object, Built>();

/** Forgets the cached points of a controller. */
export function drop(rel: Rel): void {
  caches.delete(rel);
}
/** Validated and sampled chart points of a tooltip. */
export function getChartPoints(rel: Rel): readonly WarTooltipChartPoint[] {
  return createChartPointSet(rel).shown;
}
/** Builds the validated, sampled and windowed chart point set with its summary. */
export function createChartPointSet(rel: Rel): Built {
  const host = rel.host;
  const raw: unknown = host.chartPoints;
  const list = Array.isArray(raw) ? (raw as readonly unknown[]) : [];
  const max = parsePositiveInteger(host.maxPoints, 10000);
  const { features, requested } = resolveChartFeatures(host, list, max, rel);
  const ready = !!features;
  const windowing = host.windowing === true;
  const cached = caches.get(rel);
  if (
    cached &&
    cached.raw === raw &&
    cached.length === list.length &&
    cached.max === max &&
    cached.method === requested &&
    cached.ready === ready &&
    cached.windowing === windowing
  )
    return cached;
  const { shown, valid, method } = computeSampleChartPoints(list, max, requested, features);
  const next: Built = {
    raw,
    length: list.length,
    max,
    method: requested,
    ready,
    windowing,
    shown,
    sorted: windowing ? [...shown].sort((a, b) => a.x - b.x) : [],
    summary: {
      total: list.length,
      shown: shown.length,
      hidden: list.length - shown.length,
      invalid: list.length - valid.length,
      method,
    },
  };
  caches.set(rel, next);
  return next;
}

/** Resolves the requested sampling method and the loaded chart features. */
function resolveChartFeatures(host: any, list: readonly unknown[], max: number, rel: Rel): { features: any; requested: 'head' | 'stride' | 'extremes' } {
  const requested = ['head', 'stride', 'extremes'].includes(host.sampling)
    ? host.sampling
    : 'stride';
  const features = requested === 'extremes' && list.length > max
    ? rel.feature('extremes', true)
    : undefined;
  return { features, requested };
}

/** Keeps the valid chart points and samples them when they exceed the maximum. */
function computeSampleChartPoints(list: readonly unknown[], max: number, requested: any, features: any): { shown: WarTooltipChartPoint[]; valid: WarTooltipChartPoint[]; method: WarTooltipSummary['method'] } {
  const valid = list.filter(isPoint);
  let shown: WarTooltipChartPoint[] = valid;
  let method: WarTooltipSummary['method'] = 'none';
  if (valid.length > max) {
    method = requested === 'head' ? 'head' : 'stride';
    shown = requested === 'head' ? valid.slice(0, max) : stride(valid, max);
    if (requested === 'extremes' && features?.extremes) {
      method = 'extremes';
      shown = features.extremes(valid, max);
    }
  }
  return { shown, valid, method };
}
/** Finds the chart point nearest to a pointer position inside the target bounds. */
export function getNearestPoint(
  rel: Rel,
  x: number,
  y: number,
  bounds: Pick<DOMRect, 'width' | 'height'>,
) {
  const built = createChartPointSet(rel);
  return rel.host.windowing
    ? windowedNearest(built.sorted, x, y, bounds)
    : nearestTooltipPoint(built.shown, x, y, bounds);
}

// Names published in 2.0.0.
export { getChartPoints as points, createChartPointSet as build, getNearestPoint as nearest };
