import type {
  GradientStop,
  LineSide,
  LineStroke,
} from './line-chart-core-types.js';

/** The colour of a threshold side. */
function getSideColor(side: string | LineSide): string {
  return typeof side === 'string' ? side : (side.color ?? 'currentColor');
}

/** Vertical user-space gradient stops (0 = plot top) for value based stroke colours; undefined when none apply. */
export function getValueStops(
  stroke: LineStroke,
  domain: { min: number; max: number },
): GradientStop[] | undefined {
  const off = (v: number): number =>
    Math.min(1, Math.max(0, (domain.max - v) / (domain.max - domain.min)));
  if (stroke.valueGradient?.length)
    return [...stroke.valueGradient]
      .sort((a, b) => b.value - a.value)
      .map((s) => ({ offset: off(s.value), color: s.color }));
  if (stroke.threshold) {
    const o = off(stroke.threshold.value);
    return [
      { offset: 0, color: getSideColor(stroke.threshold.above) },
      { offset: o, color: getSideColor(stroke.threshold.above) },
      { offset: o, color: getSideColor(stroke.threshold.below) },
      { offset: 1, color: getSideColor(stroke.threshold.below) },
    ];
  }
  if (stroke.bands?.length) {
    const out: (GradientStop & { at: number })[] = [];
    stroke.bands.forEach((b, at) => {
      const hi = off(b.to ?? domain.max);
      const lo = off(b.from ?? domain.min);
      out.push(
        { offset: hi, color: b.color, at },
        { offset: lo, color: b.color, at },
      );
    });
    return out
      .sort((x, y) => x.offset - y.offset || y.at - x.at)
      .map(({ offset, color }) => ({ offset, color }));
  }
  return undefined;
}

export { getValueStops as valueStops };
