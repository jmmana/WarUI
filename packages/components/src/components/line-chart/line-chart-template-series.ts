import { getExtent } from '../../base/get-extent.js';
import { nothing, svg } from 'lit';
import { lineChartDecimate } from './line-chart-decimate.js';
import {
  hasRecordMarker,
  isMarkerStyled,
  type LineMarkerPos,
  type LineMarkerStyle,
  getPointKey,
  renderCircleMarker,
} from './line-chart-marker-core.js';
import type { LinePoint, ResolvedSeries, XY } from './line-chart-core-types.js';
import { dashArray, linearPath, runs } from './line-chart-paths.js';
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

/** The path of a series line, or undefined while the code it needs is downloading. */
function getDrawnLine(scene: LineScene, s: ResolvedSeries, pts: Point[]) {
  const { chart } = scene;
  const st = s.stroke;
  const rich = hasRichStroke(st) ? getLinePart(chart, 'stroke') : undefined;
  const curves =
    s.curve === 'linear' ? undefined : getLinePart(chart, 'curves');
  const thinner =
    s.simplify === undefined ? undefined : getLinePart(chart, 'canvas');
  // Nothing until the code of this series arrives: no plain line that jumps
  // later. After a failed download the plain line stands in.
  const failed = chart.failedParts;
  if (
    (hasRichStroke(st) && !rich && !failed.has('stroke')) ||
    (s.curve !== 'linear' && !curves && !failed.has('curves')) ||
    (s.simplify !== undefined && !thinner && !failed.has('canvas'))
  )
    return undefined;
  let shown = getShownPoints(s, pts);
  let { curve } = s;
  if (thinner) {
    const cut = st.threshold?.value;
    const at = s.axis === 'y2' ? scene.yAt2 : scene.yAt;
    const y = cut === undefined ? undefined : at(cut);
    ({ shown, curve } = thinner.getSimplifiedLine(s, shown, y));
  }
  const styled = getStylePart(chart)?.getStyledRuns(shown, s);
  const drawn = { ...s, curve };
  const d = getLinePath(scene, drawn, shown, curves, styled?.runs);
  return { rich, styled, d };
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
  const isCanvas = scene.isLineCanvas && !flow;
  const draw = chart.animated && !isCanvas && !flow && !dash ? 'draw' : '';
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
  const line = getDrawnLine(scene, s, pts);
  if (!line) return nothing;
  const { rich, styled, d } = line;
  const st = s.stroke;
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
  // Painted on the canvas; flowing dashes stay in the drawing, where they move.
  const hidden = scene.isLineCanvas && !flow ? 'hidden' : nothing;
  if (st.segment && rich)
    return svg`<g class="series" data-series=${s.id} visibility=${hidden} aria-hidden="true">${rich.renderSegments(scene, s, at, width)}${marks}</g>`;
  return svg`<g class="series ${dim && !stateStyle ? 'dimmed' : ''} ${chart.emphasized === s.id ? 'emphasized' : ''}" data-series=${s.id} data-curve=${s.curve} visibility=${hidden} aria-hidden="true">
  ${renderLineBody(scene, s, at, { d, gid, paint, width, opacity, dash, flow, rich, styled })}${defs}${marks}</g>`;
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
  const isStyled =
    isMarkerStyled(mk) || s.points.some((p) => hasRecordMarker(p?.datum));
  const marks = isStyled ? getLinePart(scene.chart, 'marks') : undefined;
  // Like the line: no plain marker that changes later. A failed download draws circles.
  if (isStyled && !marks && !scene.chart.failedParts.has('marks'))
    return nothing;
  const valid = s.points.filter((p): p is LinePoint => !!p && p.raw !== null);
  const rawVals = valid.map((p) => p.raw!);
  const sizeOf = marks?.createSizeResolver(mk, valid);
  const [lo, hi] = getExtent(rawVals);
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
    return renderPointMarker(
      scene,
      s,
      p,
      { sized: sizeOf?.(vi), isSpecial: !!special, kind, y },
      marks,
    );
  });
}

/** A round marker of the size and colors of its series. */
function getPlainLook(
  s: ResolvedSeries,
  p: LinePoint,
  isSpecial: boolean,
  [x, y]: [number, number],
) {
  const mk = s.markers;
  const size = isSpecial ? mk.size * (mk.highlight?.scale ?? 1.6) : mk.size;
  const pos: LineMarkerPos = {
    seriesId: s.id,
    index: p.index,
    x,
    y,
    r: size / 2,
    color: s.color,
    shape: 'circle',
    fill: mk.fill ?? s.color,
    stroke: mk.stroke,
    strokeWidth: mk.strokeWidth,
    visible: true,
  };
  const ov: LineMarkerStyle = {};
  return { ov, pos };
}

/** Resolves the look of one marker, records its position and renders it. */
function renderPointMarker(
  scene: LineScene,
  s: ResolvedSeries,
  p: LinePoint,
  look: {
    sized: number | undefined;
    isSpecial: boolean;
    kind: 'highlight' | 'isolated' | 'normal';
    y: number;
  },
  marks: LineChartParts['marks'] | undefined,
) {
  const mk = s.markers;
  const { sized, isSpecial, kind } = look;
  const at: [number, number] = [scene.xAt(p.index), look.y];
  const mctx = {
    seriesId: s.id,
    index: p.index,
    category: p.category,
    value: p.raw!,
    datum: p.datum,
  };
  const { ov, pos } = marks
    ? marks.resolveMarkerLook(s, p, sized, isSpecial, mctx, at)
    : getPlainLook(s, p, isSpecial, at);
  scene.chart.markPos.push(pos);
  if (!pos.visible || scene.isCanvas) return nothing;
  return (marks?.renderMarker ?? renderCircleMarker)({
    shape: pos.shape,
    symbols: mk.symbols,
    custom: marks && mk.render?.(mctx),
    cx: at[0],
    cy: at[1],
    size: pos.r * 2,
    fill: pos.fill,
    stroke: pos.stroke,
    strokeWidth: pos.strokeWidth,
    opacity: ov.opacity ?? mk.opacity,
    kind,
    mode: mk.mode,
    seriesId: s.id,
    index: p.index,
    selected: scene.chart.selectedKeys.has(getPointKey(s.id, p.index)),
    anim: mk.animation,
  });
}
