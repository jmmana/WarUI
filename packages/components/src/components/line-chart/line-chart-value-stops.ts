import type {
  Domain,
  GradientStop,
  LineSide,
  LineStroke,
} from './line-chart-core-types.js';

/** What places a value on a vertical axis. */
type ValueAxisMapping = Pick<Domain, 'min' | 'max' | 'map' | 'reverse'>;

/** The colour of a threshold side. */
function getSideColor(side: string | LineSide): string {
  return typeof side === 'string' ? side : (side.color ?? 'currentColor');
}

/** Hard stops where the later of two bands wins and a gap takes `base`. */
function getLayeredBandStops(
  bands: NonNullable<LineStroke['bands']>,
  domain: ValueAxisMapping,
  off: (v: number) => number,
  base: string,
): GradientStop[] {
  const spans = bands.map((b) => ({
    from: off(b.to ?? domain.max),
    to: off(b.from ?? domain.min),
    color: b.color,
  }));
  const edges = [0, 1, ...spans.flatMap((b) => [b.from, b.to])].sort(
    (a, b) => a - b,
  );
  return edges.slice(1).flatMap((end, i) => {
    const start = edges[i]!;
    const middle = (start + end) / 2;
    const covering = spans.filter((b) => b.from <= middle && middle <= b.to);
    const band = covering[covering.length - 1];
    const color = band?.color ?? base;
    return start === end
      ? []
      : [
          { offset: start, color },
          { offset: end, color },
        ];
  });
}

/** Stops of a threshold, a gradient or bands, for an axis with its maximum on top. */
function getUprightStops(
  stroke: LineStroke,
  domain: ValueAxisMapping,
  off: (v: number) => number,
  base: string,
): GradientStop[] | undefined {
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
    if (stroke.composeStyles)
      return getLayeredBandStops(stroke.bands, domain, off, base);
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

/** Vertical user-space gradient stops (0 = plot top) for value based stroke colours, placed as the axis maps values; undefined when none apply. */
export function getValueStops(
  stroke: LineStroke,
  domain: ValueAxisMapping,
  base = 'currentColor',
): GradientStop[] | undefined {
  const map = domain.map ?? ((v: number) => v);
  const low = map(domain.min);
  const high = map(domain.max);
  const stops = getUprightStops(
    stroke,
    domain,
    (v) => Math.min(1, Math.max(0, (high - map(v)) / (high - low))),
    base,
  );
  if (!domain.reverse) return stops;
  return stops
    ?.map((s) => ({ offset: 1 - s.offset, color: s.color }))
    .reverse();
}

export { getValueStops as valueStops };
