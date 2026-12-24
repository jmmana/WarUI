/** The top and bottom edges of a fill: gaps, alignment, curves and thinning. */
import type { ResolvedSeries, XY } from '../line-chart-core-types.js';
import { seriesPath, type LineCurve } from '../line-chart-core.js';
import { getThinnedEdges, getLargestTriangles } from './area-thin.js';
import { getPathPoints } from './area-shapes.js';

export type Pt = XY | null;
export type GapMode = 'break' | 'connect' | 'zero';

/** What the edges need from the drawing. */
export interface EdgeContext {
  mk: (vals: readonly (number | null | undefined)[]) => Pt[];
  tops: Map<string, (number | null)[]>;
}

/** What the fill does over missing values: its own `gapMode`, else the series `missing`. */
export function getGapMode(s: ResolvedSeries): GapMode {
  const own = s.area?.gapMode;
  if (own) return own;
  return s.missing === 'gap' ? 'break' : s.missing;
}

/**
 * Values at the categories a series has no record for, on the straight line
 * between its records around them. Categories before the first and after the
 * last stay empty, so two series fill only where both reach.
 */
function getAligned(
  s: ResolvedSeries,
  values: (number | null)[],
): (number | null)[] {
  const has = s.points.map((p) => p?.datum !== undefined);
  let before = -1;
  return values.map((value, i) => {
    if (has[i]) before = i;
    if (has[i] || before < 0) return value;
    const after = has.indexOf(true, i);
    const a = values[before];
    const b = after < 0 ? null : values[after];
    if (a === null || a === undefined || b === null || b === undefined)
      return value;
    return a + ((b - a) * (i - before)) / (after - before);
  });
}

/** The edge of one series under the gap mode of a fill: a missing value breaks it or is zero. */
export function getEdge(
  s: ResolvedSeries,
  c: EdgeContext,
  mode: GapMode,
  isAligned = false,
): Pt[] {
  const tops = c.tops.get(s.id);
  const values = s.points.map((p, i) => {
    const isMissing = !p || p.raw === null;
    if (isMissing && mode !== 'zero') return null;
    return tops?.[i] ?? (isMissing ? 0 : p.value);
  });
  return c.mk(isAligned ? getAligned(s, values) : values);
}

/** The edges as drawn: every point, or the ones `decimation` keeps. */
export function getDrawnEdges(
  s: ResolvedSeries,
  top: Pt[],
  bottom: Pt[],
): readonly [Pt[], Pt[]] {
  const mode = s.def?.decimation;
  if (mode === 'minmax') return getThinnedEdges(top, bottom);
  if (mode === 'lttb') return getLargestTriangles(top, bottom);
  return [top, bottom];
}

/** The half steps a step line holds beyond its first and last points, on a fill too. */
export function getExtendedEdge(s: ResolvedSeries, edge: Pt[]): Pt[] {
  const isMiddle = s.curve === 'stepMiddle';
  const isFirst = isMiddle || (s.curve === 'stepBefore' && s.extendFirstStep);
  const isLast = isMiddle || (s.curve === 'stepAfter' && s.extendLastStep);
  if ((!isFirst && !isLast) || edge.length < 2) return edge;
  const slot = Math.abs((edge[1]?.x ?? 0) - (edge[0]?.x ?? 0));
  const reach = isMiddle ? slot / 2 : slot;
  const out = [...edge];
  const head = edge[0];
  const tail = edge.at(-1);
  if (isFirst && head) out.unshift({ x: head.x - reach, y: head.y });
  if (isLast && tail) out.push({ x: tail.x + reach, y: tail.y });
  return out;
}

/**
 * Two edges as the straight pieces their curve draws, sample by sample, so that
 * crossings fall on the curve. A gap on either side ends a stretch on both.
 */
export function getCurveEdges(
  curve: LineCurve,
  a: readonly Pt[],
  b: readonly Pt[],
  options: { tension?: number; clamp?: boolean } = {},
): readonly [readonly Pt[], readonly Pt[]] {
  if (curve === 'linear') return [a, b];
  const out: [Pt[], Pt[]] = [[], []];
  let run: [XY[], XY[]] = [[], []];
  const close = () => {
    const [p, q] = run.map((points) =>
      points.length > 1
        ? getPathPoints(seriesPath([points], curve, options))
        : points,
    );
    out[0].push(...p!, null);
    out[1].push(...q!, null);
    run = [[], []];
  };
  a.forEach((p, i) => {
    const q = b[i];
    if (!p || !q) close();
    else {
      run[0].push(p);
      run[1].push(q);
    }
  });
  close();
  return out;
}
