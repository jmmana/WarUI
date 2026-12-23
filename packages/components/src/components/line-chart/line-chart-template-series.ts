import { nothing, svg } from 'lit';
import { lineChartDecimate } from './line-chart-decimate.js';
import {
  type LineMarkerContext,
  type LineMarkerPos,
  LINE_CHART_HC_SHAPES,
  lineChartMergeMarker,
  lineChartPointKey,
  lineChartPointMarker,
  lineChartRenderMarker,
} from './line-chart-markers.js';
import type { LinePoint, ResolvedSeries, XY } from './line-chart-core-types.js';
import { dashArray, linearPath, runs } from './line-chart-paths.js';
import { readField, toNumber } from './line-chart-fields.js';
import {
  type LineScene,
  getSeriesGradientId,
  getStepEnds,
  isDimmed,
} from './line-chart-scene.js';
import { type LineChartParts, getLinePart } from './line-chart-parts.js';
import { getStylePart } from './line-chart-records.js';

type Point = { x: number; y: number } | null;

/** The points the line goes through: thinned when `decimate` is set, gaps kept. */
function getShownPoints(s: ResolvedSeries, pts: Point[]): Point[] {
  if (!s.decimate) return pts;
  const values = pts.map((p) => (p ? p.y : null));
  const kept = new Set(lineChartDecimate(values, s.decimate));
  return pts.filter((_, i) => kept.has(i));
}

/** Path data of a series line through the shown points. */
function getLinePath(
  scene: LineScene,
  s: ResolvedSeries,
  shown: Point[],
  curves: LineChartParts['curves'] | undefined,
  styled: XY[][] | undefined,
): string {
  const list = styled ?? runs(shown, s.missing === 'connect');
  return curves
    ? curves.getSeriesPath(list, s.curve, {
        tension: s.tension,
        clamp: s.clamp,
        ...(s.curve.startsWith('step') && { ends: getStepEnds(scene, s) }),
      })
    : list.map(linearPath).join('');
}

/** True when the stroke uses a gradient, value colours, x ranges or a segment callback. */
function hasRichStroke(st: ResolvedSeries['stroke']): boolean {
  return Boolean(
    st.gradient ??
    st.valueGradient ??
    st.threshold ??
    st.bands ??
    st.ranges ??
    st.segment,
  );
}

/** What `renderSeries` already worked out about the line of one series. */
interface LineLook {
  d: string;
  gid: string;
  paint: string;
  width: number | undefined;
  opacity: number | undefined;
  dash: string | undefined;
  flow: boolean;
  rich: LineChartParts['stroke'] | undefined;
  styled: ReturnType<LineChartParts['style']['getStyledRuns']> | undefined;
}

/** The line path (or its two threshold sides), range overlays, bridges and threshold line. */
function renderLineBody(
  scene: LineScene,
  s: ResolvedSeries,
  at: (v: number) => number,
  line: LineLook,
) {
  const { d, gid, paint, width, opacity, dash, flow, rich, styled } = line;
  const { chart } = scene;
  const st = s.stroke;
  const look = getStylePart(chart);
  const cutY = st.threshold ? at(st.threshold.value) : 0;
  const cut = { id: `${gid}-side`, y: cutY, width };
  const sides = look?.renderThresholdSides(scene, s, d, cut);
  const draw = chart.animated && !flow && !dash ? 'draw' : '';
  const rangeLines = rich
    ? rich.renderRangeLines(scene, s, d, `${gid}-clip`, width)
    : nothing;
  const extras = look && [
    look.renderGapParts(s, styled!, width),
    look.renderThresholdLine(scene, s, cutY),
  ];
  return svg`${sides ?? svg`<path class="line ${draw} ${flow ? 'flow' : ''}" part="line" pathLength=${dash ? nothing : 1} d=${d} stroke=${paint} stroke-width=${width ?? nothing} stroke-opacity=${opacity ?? nothing} shape-rendering=${st.crisp ? 'crispEdges' : nothing} stroke-dasharray=${dash || nothing} stroke-dashoffset=${st.dashOffset ?? nothing} stroke-linecap=${st.cap ?? nothing} stroke-linejoin=${st.join ?? nothing} stroke-miterlimit=${st.miterLimit ?? nothing} data-curve=${s.curve} style=${`--war-linechart-duration:${chart.duration}ms${st.flowStyle ?? ''}`}></path>`}${rangeLines}${extras}`;
}

/** The line, ranges, gradient and markers of one series. */
export function renderSeries(scene: LineScene, s: ResolvedSeries) {
  // Nothing until the checked stroke options arrive: no line that changes later.
  if (!s.visible || s.noLine || (scene.chart.isDataPending && s.points.length))
    return nothing;
  const { chart, xAt, yAt, yAt2, tops } = scene;
  const at = s.axis === 'y2' ? yAt2 : yAt;
  const top1 = tops.get(s.id);
  const dom = (s.axis === 'y2' && scene.domain2) || scene.domain;
  const pts = s.points.map((p, i) => {
    const v = top1 ? top1[i] : (p?.value ?? null);
    return p && v !== null && v !== undefined && !dom.isGap?.(v)
      ? { x: xAt(p.index), y: at(v) }
      : null;
  });
  const st = s.stroke;
  const rich = hasRichStroke(st) ? getLinePart(chart, 'stroke') : undefined;
  const curves =
    s.curve === 'linear' ? undefined : getLinePart(chart, 'curves');
  // Nothing until the code of this series arrives: no plain line that jumps
  // later. After a failed download the plain line stands in.
  const failed = chart.failedParts;
  if (
    (hasRichStroke(st) && !rich && !failed.has('stroke')) ||
    (s.curve !== 'linear' && !curves && !failed.has('curves'))
  )
    return nothing;
  const shown = getShownPoints(s, pts);
  const styled = getStylePart(chart)?.getStyledRuns(shown, s);
  const d = getLinePath(scene, s, shown, curves, styled?.runs);
  const dash = dashArray(st.dash);
  const dim = isDimmed(chart, s.id);
  const marks = renderSeriesMarkers(scene, s, at, top1);
  const flow = Boolean(st.flow && chart.animated && dash);
  const gid = getSeriesGradientId(scene, s);
  const { paint, defs } = rich
    ? rich.renderGradient(scene, s, gid)
    : { paint: s.color, defs: nothing };
  const stateStyle =
    chart.emphasized === s.id
      ? st.states?.emphasized
      : dim
        ? st.states?.dimmed
        : undefined;
  const width = stateStyle?.width ?? st.width;
  const opacity = stateStyle?.opacity ?? st.opacity;
  if (st.segment && rich)
    return svg`<g class="series" data-series=${s.id} aria-hidden="true">${rich.renderSegments(scene, s, at, width)}${marks}</g>`;
  return svg`<g class="series ${dim && !stateStyle ? 'dimmed' : ''} ${chart.emphasized === s.id ? 'emphasized' : ''}" data-series=${s.id} aria-hidden="true">
  ${renderLineBody(scene, s, at, { d, gid, paint, width, opacity, dash, flow, rich, styled })}${defs}${marks}</g>`;
}

type SeriesMarkers = ResolvedSeries['markers'];

/** Size of each marker from `sizeField`, scaled into `sizeRange`; undefined without it. */
function createSizeResolver(
  mk: SeriesMarkers,
  valid: LinePoint[],
): (index: number) => number | undefined {
  const sizes = mk.sizeField
    ? valid.map((p) => toNumber(readField(p.datum, mk.sizeField!)))
    : [];
  const nums = sizes.filter((v): v is number => v !== null);
  const [low, high] = mk.sizeRange ?? [4, 16];
  const smin = Math.min(...nums);
  const smax = Math.max(...nums);
  return (index) => {
    const value = sizes[index];
    if (!mk.sizeField || value === null || value === undefined)
      return undefined;
    return smax === smin
      ? low
      : low + ((value - smin) / (smax - smin)) * (high - low);
  };
}

/** Draws the markers of one series and records their positions for hit testing. */
function renderSeriesMarkers(
  scene: LineScene,
  s: ResolvedSeries,
  at: (v: number) => number,
  top1: (number | null)[] | undefined,
) {
  const mk = s.markers;
  if (!mk.visible) return nothing;
  const valid = s.points.filter((p): p is LinePoint => !!p && p.raw !== null);
  const rawVals = valid.map((p) => p.raw!);
  const sizeOf = createSizeResolver(mk, valid);
  const lo = Math.min(...rawVals);
  const hi = Math.max(...rawVals);
  const dom = (s.axis === 'y2' && scene.domain2) || scene.domain;
  const spacing =
    s.points.length > 1 ? scene.pw / (s.points.length - 1) : scene.pw;
  return valid.map((p, vi) => {
    const hl = mk.highlight;
    const isolated =
      s.points[p.index - 1]?.raw == null && s.points[p.index + 1]?.raw == null;
    const special =
      (hl?.first && vi === 0) ||
      (hl?.last && vi === valid.length - 1) ||
      (hl?.min && p.raw === lo) ||
      (hl?.max && p.raw === hi);
    const dense = !!mk.minSpacing && spacing < mk.minSpacing;
    if (dense && !special && !isolated) return nothing;
    const kind = special
      ? 'highlight'
      : isolated && dense
        ? 'isolated'
        : 'normal';
    const value = top1 ? (top1[p.index] ?? p.raw!) : p.raw!;
    if (dom.isGap?.(value)) return nothing;
    const y = at(value);
    return renderPointMarker(scene, s, p, sizeOf(vi), !!special, kind, y);
  });
}

/** Position and look of a marker after per-point and `style` overrides. */
function resolveMarkerLook(
  s: ResolvedSeries,
  p: LinePoint,
  sized: number | undefined,
  isSpecial: boolean,
  mctx: LineMarkerContext,
  at: [number, number],
) {
  const mk = s.markers;
  const hc = !!mk.highContrast;
  let size = sized ?? mk.size;
  if (isSpecial) size *= mk.highlight?.scale ?? 1.6;
  if (hc) size = Math.max(size, 9);
  const ov = lineChartMergeMarker(
    mk.style?.(mctx),
    lineChartPointMarker(p.datum),
  );
  const baseShape =
    hc && mk.shape === 'circle' && !mk.cycle
      ? LINE_CHART_HC_SHAPES[s.slot % LINE_CHART_HC_SHAPES.length]!
      : mk.shape;
  const pos: LineMarkerPos = {
    seriesId: s.id,
    index: p.index,
    x: at[0],
    y: at[1],
    r: (ov.size ?? size) / 2,
    color: s.color,
    shape: ov.shape ?? baseShape,
    fill: ov.fill ?? mk.fill ?? s.color,
    stroke: ov.stroke ?? mk.stroke ?? undefined,
    strokeWidth: ov.strokeWidth ?? (hc ? 2 : mk.strokeWidth),
    visible: ov.visible !== false,
  };
  return { ov, pos };
}

/** Resolves the look of one marker, records its position and renders it. */
function renderPointMarker(
  scene: LineScene,
  s: ResolvedSeries,
  p: LinePoint,
  sized: number | undefined,
  isSpecial: boolean,
  kind: 'highlight' | 'isolated' | 'normal',
  cy: number,
) {
  const mk = s.markers;
  const cx = scene.xAt(p.index);
  const mctx = {
    seriesId: s.id,
    index: p.index,
    category: p.category,
    value: p.raw!,
    datum: p.datum,
  };
  const { ov, pos } = resolveMarkerLook(s, p, sized, isSpecial, mctx, [cx, cy]);
  scene.chart.markPos.push(pos);
  if (!pos.visible || scene.isCanvas) return nothing;
  return lineChartRenderMarker({
    shape: pos.shape,
    symbols: mk.symbols,
    custom: mk.render?.(mctx),
    cx,
    cy,
    size: pos.r * 2,
    fill: pos.fill,
    stroke: pos.stroke,
    strokeWidth: pos.strokeWidth,
    opacity: ov.opacity ?? mk.opacity,
    kind,
    mode: mk.mode,
    seriesId: s.id,
    index: p.index,
    selected: scene.chart.selectedKeys.has(lineChartPointKey(s.id, p.index)),
    anim: mk.animation,
  });
}
