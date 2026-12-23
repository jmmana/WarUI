/** Value arithmetic of reference lines: what the public setters need at once. */
import type { WarBarChartValueAxisRef } from './bar-chart-annotation-types.js';
import type { Geometry } from './bar-chart-annotations.js';
import type { AnnotationController } from './bar-chart-annotation-control.js';

/** Scale and domain of the primary axis or of an entry of `valueAxes`. */
export function getOf(
  g: Geometry,
  axes: WarBarChartValueAxisRef[],
  id: string | undefined,
) {
  const axis = axes.find((a) => a.id === id);
  const bound = g.axes?.find((a) => a.id === id);
  if (bound) return { scale: bound.scale, low: bound.low, high: bound.high };
  if (!axis || axis.min === undefined || axis.max === undefined)
    return { scale: g.scale, low: g.low, high: g.high };
  const { plot, horizontal } = g;
  const [min, max] = [axis.min, axis.max];
  const span = max - min || 1;
  return {
    low: min,
    high: max,
    scale: (v: number) => {
      const share = (v - min) / span;
      return horizontal
        ? plot.x + share * plot.width
        : plot.y + plot.height * (1 - share);
    },
  };
}

/** Moves a reference line to a value, within its limits and the axis domain. */
export function applyLineValue(
  c: AnnotationController,
  id: string,
  value: number,
): number | undefined {
  const line = c.host.referenceLines?.find((l) => l.id === id);
  if (!line) return undefined;
  const shared = c.host.thresholdLines;
  const snap =
    line.snap ?? (typeof shared?.snap === 'number' ? shared.snap : 0);
  let next = snap ? Math.round(value / snap) * snap : value;
  if (shared?.snap === true && c.geometry) {
    const data = c.geometry.rows.flat().filter((v): v is number => v !== null);
    next = data.reduce(
      (best, v) => (Math.abs(v - value) < Math.abs(best - value) ? v : best),
      data[0] ?? next,
    );
  }
  if (c.geometry) {
    const axis = getOf(c.geometry, c.host.valueAxes ?? [], line.axisId);
    next = Math.min(axis.high, Math.max(axis.low, next));
  }
  next = Math.min(line.max ?? Infinity, Math.max(line.min ?? -Infinity, next));
  next = Number(next.toPrecision(10));
  c.host.referenceLines = c.host.referenceLines!.map((l) =>
    l.id === id ? { ...l, value: next } : l,
  );
  return next;
}

/** Moves an editable threshold programmatically; fires both threshold events. */
export function applyThresholdValue(
  c: AnnotationController,
  id: string,
  value: number,
): number | undefined {
  const next = c.setLine(id, value);
  if (next === undefined) return undefined;
  c.host.emit('threshold-change', { id, value: next });
  c.host.emit('threshold-change-end', { id, value: next });
  return next;
}

/** Computes the data value under a pixel offset. */
export function computeAnnotationValue(
  c: AnnotationController,
  pixel: number,
  axisId?: string,
): number {
  const axis = getOf(c.geometry, c.host.valueAxes ?? [], axisId);
  const a = axis.scale(axis.low);
  const b = axis.scale(axis.high);
  return axis.low + ((pixel - a) / (b - a || 1)) * (axis.high - axis.low);
}
