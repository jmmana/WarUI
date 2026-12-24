import { svg } from 'lit';
import {
  readField,
  seriesPath,
  toNumber,
  type Resolved,
  type ResolvedSeries,
  type XY,
} from '../line-chart-core.js';
import {
  areaBaseline,
  areaPath,
  bandEdges,
  getSignedPolygons,
  type LineArea,
  type LineBand,
} from './line-chart-area.js';
import {
  emitCrossovers,
  getSeriesCrossings,
  setCrossings,
} from '../parts/area-crossover.js';
import {
  getCurveEdges,
  getDrawnEdges,
  getEdge,
  getExtendedEdge,
  getGapMode,
  type Pt,
} from '../parts/area-edges.js';
import { applyFillAccess } from '../parts/area-a11y.js';
import { isLevelHidden } from '../parts/area-keys.js';
import { renderTablePager } from '../parts/area-table.js';
import { getAreaTheme, getThemedArea } from '../parts/area-theme.js';
import { applyFillEmphasis } from '../parts/area-emphasis.js';
import { emitBandHover } from '../parts/area-hover.js';
import { renderFillMotion } from '../parts/area-motion.js';
import { resolveAreaPaint, type PaintContext } from '../parts/area-paint.js';
import { renderClipped } from '../parts/area-range.js';
import { applyMovedStart, applyRangeHandles } from '../parts/area-handle.js';
import type { LineChartHost } from '../line-chart-host.js';

/** What the area module reads from the chart. */
export interface AreaHost {
  resolved: Resolved;
}

/** The chart's drawing helpers for one series. */
export interface FillContext extends PaintContext {
  mk: (vals: readonly (number | null | undefined)[]) => (XY | null)[];
  topPts: (XY | null)[];
  tops: Map<string, (number | null)[]>;
  xAt: (index: number) => number;
}

/** The edges of a band, read from the series datums. */
export function bandOf(host: AreaHost, s: ResolvedSeries, b: LineBand) {
  return bandEdges(
    b,
    s.points.map((p) => p?.datum),
    (d: unknown, field: string) => toNumber(readField(d, field)),
    s.points.map((p) => p?.value ?? null),
  );
}

/** Values the area baselines and bands add to the value domain. */
export function applyDomainValues(
  host: AreaHost,
  s: ResolvedSeries,
  values: number[],
  isLog = false,
): void {
  const baseline = s.area?.baseline;
  // A log axis has no zero to reach.
  if (!isLog && s.area && (baseline === undefined || baseline === 'zero'))
    values.push(0);
  if (typeof baseline === 'number') values.push(baseline);
  for (const b of s.bands) {
    const e = bandOf(host, s, b);
    for (const v of [...e.low, ...e.high]) if (v !== null) values.push(v);
  }
}

const BLENDS = ['multiply', 'screen', 'overlay', 'darken', 'lighten'];

/** The opacity token and the blend mode, as inline style. */
function getFillStyle(a: LineArea, token: string | false, opacity: number) {
  const blend = BLENDS.includes(a.blendMode ?? '') ? a.blendMode : undefined;
  return `${token ? `fill-opacity:var(${token}, ${opacity});` : ''}${blend ? `mix-blend-mode:${blend}` : ''}`;
}

/** The filled shapes of an area against `between`: one path per region. */
function renderSigned(
  a: LineArea,
  s: ResolvedSeries,
  top: readonly Pt[],
  bottom: readonly Pt[],
  isReversed: boolean | undefined,
) {
  const opacity = a.opacity ?? 0.2;
  const polys = getSignedPolygons(...getCurveEdges(s.curve, top, bottom, s));
  const colors = isReversed
    ? { above: a.signed!.below, below: a.signed!.above }
    : a.signed!;
  return (['above', 'below'] as const).map((side) =>
    polys[side]
      .split(/(?=M)/)
      .filter(Boolean)
      .map(
        (d) =>
          svg`<path class="area signed" data-side=${side} data-region=${side} d=${d} fill=${colors[side]} fill-opacity=${opacity} style=${getFillStyle(a, false, opacity)}></path>`,
      ),
  );
}

/** The area path of one series: signed regions against `between`, or one filled shape. */
function renderAreaPath(
  host: AreaHost,
  s: ResolvedSeries,
  c: FillContext,
  a: LineArea,
) {
  const o = a.range;
  const mode = getGapMode(s);
  // A hidden target leaves the fill on its baseline.
  const other = a.between
    ? host.resolved.series.find((t) => t.id === a.between && t.visible)
    : undefined;
  const cut = (pts: Pt[]) =>
    o ? pts.map((p, i) => (i >= o[0] && i <= o[1] ? p : null)) : pts;
  const topPts = getEdge(s, c, mode, Boolean(other));
  const otherPts = other ? getEdge(other, c, mode, true) : undefined;
  if (other && otherPts) {
    const count = host.resolved.categories.length;
    const positions = getSeriesCrossings(s, topPts, otherPts, c.xAt, count);
    setCrossings(host, s.id, { targetId: other.id, positions });
  }
  const base = c.at(areaBaseline(a.baseline, c.dom));
  // A baseline off the plot is cut at its edge.
  const floor = Math.max(c.top, Math.min(c.top + c.ph, base));
  const bottom =
    otherPts ?? topPts.map((p) => (p ? { x: p.x, y: floor } : null));
  const [top, low] = getDrawnEdges(s, cut(topPts), cut(bottom));
  if (a.signed && otherPts) return renderSigned(a, s, top, low, c.dom.reverse);
  const d = areaPath(
    getExtendedEdge(s, top),
    getExtendedEdge(s, low),
    s.curve,
    mode === 'connect',
    { tension: s.tension, clamp: s.clamp },
  );
  const { fill, defs } = resolveAreaPaint(s, a, c);
  const isPainted = a.gradient || a.pattern;
  const opacity = a.opacity ?? (isPainted ? 1 : 0.2);
  const token = a.opacity === undefined && !isPainted;
  return svg`${defs}<path class=${`area ${s.id}`} part="area" d=${d} fill=${fill} fill-opacity=${opacity} style=${getFillStyle(a, token && '--war-line-area-opacity', opacity)}></path>`;
}

/** The area of a series and its zones, each cut to its range. */
function renderAreas(host: AreaHost, s: ResolvedSeries, c: FillContext) {
  const a = s.area!;
  const cats = host.resolved.categories;
  const zones = s.def?.zones ?? [];
  return [
    renderClipped(
      renderAreaPath(host, s, c, getThemedArea(host, s, a)),
      applyMovedStart(host, s.id, a.xRange, cats, c.xAt),
      `${c.gid}-range`,
      cats,
      c.xAt,
    ),
    ...zones.map((zone, i) =>
      renderClipped(
        renderAreaPath(
          host,
          s,
          { ...c, gid: `${c.gid}-z${i}` },
          getThemedArea(host, s, {
            ...a,
            gradient: undefined,
            ...(zone as LineArea),
          }),
        ),
        zone.xRange,
        `${c.gid}-zone${i}`,
        cats,
        c.xAt,
      ),
    ),
  ];
}

/** The outline of one edge, a piece per stretch between gaps. */
function getEdgePath(edge: readonly Pt[], s: ResolvedSeries): string {
  const runs: XY[][] = [[]];
  for (const p of edge)
    if (p) runs.at(-1)!.push(p);
    else runs.push([]);
  return seriesPath(
    runs.filter((run) => run.length > 1),
    s.curve,
    { tension: s.tension, clamp: s.clamp },
  );
}

/** One band: its fill and, when asked or with no line, its two outlines. */
function renderBand(
  host: AreaHost,
  s: ResolvedSeries,
  b: LineBand,
  bi: number,
  c: FillContext,
) {
  const e = bandOf(host, s, b);
  // `missing: 'zero'` leaves a band broken, as in 2.0.0; `gapMode` fills it.
  const gap = s.def?.gapMode ?? (s.missing === 'zero' ? 'break' : s.missing);
  const fill = (values: (number | null)[]) =>
    c.mk(gap === 'zero' ? values.map((v) => v ?? 0) : values);
  const [high, low] = getDrawnEdges(s, fill(e.high), fill(e.low));
  const top = getExtendedEdge(s, high);
  const bottom = getExtendedEdge(s, low);
  // Edges of `band` ignore the tension of the line, as in 2.0.0.
  const curve = s.def?.['band'] ? {} : { tension: s.tension, clamp: s.clamp };
  const d = areaPath(top, bottom, s.curve, gap === 'connect', curve);
  const theme = getAreaTheme(host, s);
  const color =
    b.color ??
    s.explicitColor ??
    theme.color ??
    `var(--war-line-band-color, ${s.color})`;
  const paint = b.paint
    ? resolveAreaPaint(s, getThemedArea(host, s, b.paint), {
        ...c,
        gid: `${c.gid}-b${bi}`,
      })
    : { fill: color, defs: '' };
  const isPainted = b.paint?.gradient || b.paint?.pattern;
  const opacity =
    b.opacity ?? theme.opacity ?? (isPainted ? 1 : b.paint ? 0.2 : 0.15);
  const style = getFillStyle(b.paint ?? {}, false, opacity);
  const edges = [
    (b.strokeLow ?? s.noLine) ? bottom : undefined,
    (b.strokeHigh ?? s.noLine) ? top : undefined,
  ].map((edge) =>
    edge
      ? svg`<path class="band-edge" d=${getEdgePath(edge, s)} fill="none" stroke=${b.color ?? s.color} stroke-width="1"></path>`
      : '',
  );
  return renderClipped(
    svg`${paint.defs}<path class="band" part="band" data-band=${bi} d=${d} fill=${paint.fill} fill-opacity=${opacity} style=${style}></path>${edges}`,
    applyMovedStart(host, s.id, b.xRange, host.resolved.categories, c.xAt),
    `${c.gid}-band${bi}`,
    host.resolved.categories,
    c.xAt,
  );
}

/** The area and band paths of one series on one layer. */
export function renderFills(
  host: AreaHost,
  s: ResolvedSeries,
  layer: 'below' | 'above',
  c: FillContext,
): unknown[] {
  const parts: unknown[] = [];
  const { left, width: pw } = (host as LineChartHost).plotBox;
  c = { ...c, left, pw };
  if (s.area && (s.area.layer ?? 'below') === layer)
    parts.push(...renderAreas(host, s, c));
  if (layer === 'below')
    for (const [bi, b] of s.bands.entries())
      parts.push(
        isLevelHidden(host, s.id, b.label) ? '' : renderBand(host, s, b, bi, c),
      );
  return parts;
}

export { renderFills as fills };

export { renderFillSwatch } from '../parts/area-swatch.js';
export { renderCover } from '../parts/area-cover.js';

/** After each render: tells the events, then adjusts and moves the fills. */
export function renderFillEffects(chart: LineChartHost): void {
  emitCrossovers(chart);
  emitBandHover(chart);
  applyFillAccess(chart);
  applyFillEmphasis(chart);
  applyRangeHandles(chart);
  renderTablePager(chart);
  renderFillMotion(chart);
}

export { applyDomainValues as domainValues, renderFillMotion };
export { applyFillSeries } from '../parts/area-names.js';
export { applyLinkedBands } from '../parts/area-linked.js';
export { getBandText } from '../parts/area-hover.js';
