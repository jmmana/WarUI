import { html, nothing, svg } from 'lit';
import {
  readField,
  toNumber,
  valueStops,
  type Domain,
  type Resolved,
  type ResolvedSeries,
  type XY,
} from '../line-chart-core.js';
import {
  areaBaseline,
  areaPath,
  bandEdges,
  getSignedPolygons,
  type LineBand,
} from './line-chart-area.js';
import {
  emitCrossovers,
  getCrossings,
  setCrossings,
} from '../parts/area-crossover.js';
import { applyFillEmphasis } from '../parts/area-emphasis.js';
import { emitBandHover } from '../parts/area-hover.js';
import { renderFillMotion } from '../parts/area-motion.js';
import { getThinnedEdges } from '../parts/area-thin.js';
import type { LineChartHost } from '../line-chart-host.js';

/** What the area module reads from the chart. */
export interface AreaHost {
  resolved: Resolved;
}

/** The chart's drawing helpers for one series. */
export interface FillContext {
  mk: (vals: readonly (number | null | undefined)[]) => (XY | null)[];
  topPts: (XY | null)[];
  tops: Map<string, (number | null)[]>;
  gid: string;
  dom: Domain;
  at: (value: number) => number;
  top: number;
  ph: number;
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
  if (typeof s.area?.baseline === 'number') values.push(s.area.baseline);
  for (const b of s.bands) {
    const e = bandOf(host, s, b);
    for (const v of [...e.low, ...e.high]) if (v !== null) values.push(v);
  }
}

/** Tile content of a pattern fill. */
function renderPatternBody(pattern: string, color: string) {
  if (pattern === 'dots')
    return svg`<circle cx="4" cy="4" r="1.5" fill=${color}></circle>`;
  if (pattern === 'lines')
    return svg`<path d="M0 4H8" stroke=${color} stroke-width="1.5"></path>`;
  if (pattern === 'cross')
    return svg`<path d="M0 8L8 0M0 0L8 8" stroke=${color} stroke-width="1"></path>`;
  return svg`<path d="M0 8L8 0" stroke=${color} stroke-width="1.5"></path>`;
}

/** Fill paint of an area (colour, pattern, threshold or gradient) and the defs it needs. */
function resolveAreaPaint(
  s: ResolvedSeries,
  c: FillContext,
  fillColor: string,
) {
  const { gid, dom, top, ph } = c;
  const a = s.area!;
  const defs: unknown[] = [];
  let fill = `var(--war-linechart-area-${s.slot + 1}, ${fillColor})`;
  if (a.pattern) {
    const pid = `${gid}-pat`;
    defs.push(
      svg`<pattern id=${pid} patternUnits="userSpaceOnUse" width="8" height="8">${renderPatternBody(a.pattern, fillColor)}</pattern>`,
    );
    fill = `url(#${pid})`;
  } else if (a.threshold) {
    const st = valueStops({ threshold: a.threshold }, dom) ?? [];
    defs.push(
      svg`<linearGradient id=${`${gid}-th`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1=${top} y2=${top + ph}>${st.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient>`,
    );
    fill = `url(#${gid}-th)`;
  } else if (a.gradient) {
    const g = a.gradient === true ? {} : a.gradient;
    const rad = (((g.angle ?? 90) - 90) * Math.PI) / 180;
    const x2 = 0.5 + Math.sin(rad) / 2;
    const y2 = 0.5 + (Math.cos(rad) / 2) * (dom.reverse ? -1 : 1);
    const stops = g.stops ?? [
      { offset: 0, color: fillColor },
      { offset: 1, color: fillColor },
    ];
    defs.push(
      svg`<linearGradient id=${`${gid}-fill`} x1=${1 - x2} y1=${1 - y2} x2=${x2} y2=${y2}>${stops.map((t, i) => svg`<stop offset=${t.offset} stop-color=${t.color} stop-opacity=${g.stops ? nothing : i === 0 ? 0.7 : 0}></stop>`)}</linearGradient>`,
    );
    fill = `url(#${gid}-fill)`;
  }
  return { fill, defs };
}

/** What the fill does over missing values: its own `gapMode`, else the series `missing`. */
function getGapMode(s: ResolvedSeries): 'break' | 'connect' | 'zero' {
  const own = s.area?.gapMode;
  if (own) return own;
  return s.missing === 'gap' ? 'break' : s.missing;
}

/** The edge of one series under the gap mode of a fill: a missing value breaks it or is zero. */
function getEdge(
  s: ResolvedSeries,
  c: FillContext,
  mode: ReturnType<typeof getGapMode>,
) {
  const tops = c.tops.get(s.id);
  return c.mk(
    s.points.map((p, i) => {
      const isMissing = !p || p.raw === null;
      if (isMissing && mode !== 'zero') return null;
      return tops?.[i] ?? (isMissing ? 0 : p.value);
    }),
  );
}

/** The edges as drawn: every point, or the pixel columns of `decimation`. */
function getDrawnEdges(
  s: ResolvedSeries,
  top: (XY | null)[],
  bottom: (XY | null)[],
) {
  return s.decimation === 'minmax'
    ? getThinnedEdges(top, bottom)
    : ([top, bottom] as const);
}

/** The area path of one series: signed halves against `between`, or one filled shape. */
function renderAreaPath(host: AreaHost, s: ResolvedSeries, c: FillContext) {
  const { dom, at } = c;
  const a = s.area!;
  const o = a.range;
  const mode = getGapMode(s);
  const topPts = getEdge(s, c, mode);
  const cut = (pts: typeof topPts) =>
    o ? pts.map((p, i) => (i >= o[0] && i <= o[1] ? p : null)) : pts;
  // A hidden target leaves the fill on its baseline.
  const other = a.between
    ? host.resolved.series.find((t) => t.id === a.between && t.visible)
    : undefined;
  const otherPts = other ? getEdge(other, c, mode) : undefined;
  if (other && otherPts) {
    const positions = getCrossings(topPts, otherPts);
    setCrossings(host, s.id, { targetId: other.id, positions });
  }
  const base = at(areaBaseline(a.baseline, dom));
  const bottom =
    otherPts ?? topPts.map((p) => (p ? { x: p.x, y: base } : null));
  const { fill, defs } = resolveAreaPaint(s, c, a.color ?? s.color);
  const opacity = a.opacity ?? (a.gradient || a.pattern ? 1 : 0.2);
  if (a.signed && otherPts) {
    const [a1, a2] = getDrawnEdges(s, cut(topPts), cut(otherPts));
    const polys = getSignedPolygons(a1, a2);
    const { above, below } = dom.reverse
      ? { above: a.signed.below, below: a.signed.above }
      : a.signed;
    const paths = (d: string, side: 'above' | 'below', fill: string) =>
      d
        .split(/(?=M)/)
        .filter(Boolean)
        .map(
          (region) =>
            svg`<path class="area signed" data-side=${side} data-region=${side} d=${region} fill=${fill} fill-opacity=${opacity}></path>`,
        );
    return [
      ...paths(polys.above, 'above', above),
      ...paths(polys.below, 'below', below),
    ];
  }
  const [drawnTop, drawnBottom] = getDrawnEdges(s, cut(topPts), cut(bottom));
  const d = areaPath(drawnTop, drawnBottom, s.curve, mode === 'connect', {
    tension: s.tension,
    clamp: s.clamp,
  });
  return svg`${defs}<path class=${`area ${s.id}`} part="area" d=${d} fill=${fill} fill-opacity=${opacity}></path>`;
}

/** The area and band paths of one series on one layer. */
export function renderFills(
  host: AreaHost,
  s: ResolvedSeries,
  layer: 'below' | 'above',
  c: FillContext,
): unknown[] {
  const parts: unknown[] = [];
  if (s.area && (s.area.layer ?? 'below') === layer)
    parts.push(renderAreaPath(host, s, c));
  if (layer === 'below')
    for (const [bi, b] of s.bands.entries()) {
      const e = bandOf(host, s, b);
      const fill = (values: (number | null)[]) =>
        c.mk(s.missing === 'zero' ? values.map((v) => v ?? 0) : values);
      const [high, low] = getDrawnEdges(s, fill(e.high), fill(e.low));
      const d = areaPath(high, low, s.curve, s.missing === 'connect', {});
      parts.push(
        svg`<path class="band" part="band" data-band=${bi} d=${d} fill=${b.color ?? s.color} fill-opacity=${b.opacity ?? 0.15}></path>`,
      );
    }
  return parts;
}

export { renderFills as fills };
/** The legend swatch of a series with fills: its area or band paint under its line. */
export function renderFillSwatch(s: ResolvedSeries, color: string) {
  const value = s.area?.threshold?.value ?? 0;
  const dom = { min: value - 1, max: value + 1 } as Domain;
  const paint = s.area
    ? resolveAreaPaint(
        s,
        { gid: `swatch-${s.slot}`, dom, top: 0, ph: 12 } as FillContext,
        s.area.color ?? color,
      )
    : { fill: s.bands[0]!.color ?? color, defs: nothing };
  const opacity = s.area
    ? (s.area.opacity ?? (s.area.gradient || s.area.pattern ? 1 : 0.35))
    : 0.35;
  return html`<svg
    class="swatch swatch-marker"
    part="legend-icon"
    width="24"
    height="12"
    viewBox="0 0 24 12"
    aria-hidden="true"
  >
    ${paint.defs}
    <rect
      class="fill"
      width="24"
      height="12"
      fill=${paint.fill}
      fill-opacity=${opacity}
    ></rect>
    <line x1="0" x2="24" y1="1" y2="1" stroke=${color} stroke-width="2"></line>
  </svg>`;
}

/** After each render: tells the crossings, then moves the fills that changed. */
export function renderFillEffects(chart: LineChartHost): void {
  emitCrossovers(chart);
  emitBandHover(chart);
  applyFillEmphasis(chart);
  renderFillMotion(chart);
}

export { applyDomainValues as domainValues, renderFillMotion };
export { applyLinkedBands } from '../parts/area-linked.js';
export { getBandText } from '../parts/area-hover.js';
