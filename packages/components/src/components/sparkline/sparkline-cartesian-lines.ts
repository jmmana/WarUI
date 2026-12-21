import { linePath } from './sparkline-core.js';
import type { Shape, Series } from './sparkline-types.js';
import type { CartesianContext } from './sparkline-cartesian-scale.js';
import type { RunPoint } from './sparkline-cartesian-bars.js';

/** Splits a segment where it crosses the baseline so each side keeps its colour. */
function getBaselineSplit(ctx: CartesianContext, a: RunPoint, b: RunPoint): (readonly [RunPoint, RunPoint])[] {
  const { origin, zero } = ctx;
  if (a.v >= origin === b.v >= origin) return [[a, b] as const];
  const t = (origin - a.v) / (b.v - a.v);
  const m = { x: a.x + (b.x - a.x) * t, y: zero, v: origin, i: a.i };
  return [[a, m] as const, [m, b] as const];
}

/** Draws a line run, coloured by side of the baseline when positive/negative colours are set. */
function renderSignedLine(
  ctx: CartesianContext,
  shapes: Shape[],
  run: RunPoint[],
  line: Shape,
  color: string,
): void {
  for (let k = 1; k < run.length; k++) {
    for (const [p, q] of getBaselineSplit(ctx, run[k - 1]!, run[k]!))
      shapes.push({
        ...line,
        d: `M${p.x} ${p.y}L${q.x} ${q.y}`,
        stroke: ctx.signed((p.v + q.v) / 2, color),
      });
  }
}

/** Draws the area fill and the line of one run. */
export function renderLineRun(
  ctx: CartesianContext,
  shapes: Shape[],
  series: Series,
  run: RunPoint[],
  color: string,
): void {
  const { host, zero } = ctx;
  const d =
    run.length === 1
      ? `M${run[0]!.x - 1} ${run[0]!.y}h2`
      : linePath(
          run.map((p) => [p.x, p.y]),
          host.interpolation ?? host.curve,
          host.tension,
        );
  if (series.type === 'area')
    shapes.push({
      part: 'area',
      d: `${d}L${run.at(-1)!.x} ${zero}L${run[0]!.x} ${zero}Z`,
      fill: host.fill || color,
    });
  const line: Shape = {
    part: 'line',
    d,
    stroke: color,
    ...(host.strokeWidth === undefined ? {} : { width: host.strokeWidth }),
    ...(series.dash || host.strokeDasharray
      ? { dash: series.dash || host.strokeDasharray }
      : {}),
  };
  if (!(host.positiveColor || host.negativeColor)) shapes.push(line);
  else renderSignedLine(ctx, shapes, run, line, color);
}
