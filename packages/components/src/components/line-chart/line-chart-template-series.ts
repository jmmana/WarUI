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
import {
  type LinePoint,
  type ResolvedSeries,
  dashArray,
  readField,
  runs,
  seriesPath,
  toNumber,
  valueStops,
} from './line-chart-core.js';
import {
  type LineScene,
  getSeriesGradientId,
} from './line-chart-template-parts.js';

type Point = { x: number; y: number } | null;

/** Path data of a series line, thinned by `decimate` when set. */
function getLinePath(s: ResolvedSeries, pts: Point[]): string {
  const kept = s.decimate
    ? new Set(
        lineChartDecimate(
          pts.map((p) => (p ? p.y : null)),
          s.decimate,
        ),
      )
    : undefined;
  const shown = kept ? pts.filter((_, i) => kept.has(i)) : pts;
  return seriesPath(runs(shown, s.missing === 'connect'), s.curve, {
    tension: s.tension,
    clamp: s.clamp,
  });
}

/** Linear gradient for the line stroke, and the paint that refers to it. */
function renderGradient(scene: LineScene, s: ResolvedSeries, gid: string) {
  const { domain, domain2, left, top, pw, ph } = scene;
  const st = s.stroke;
  const dom = s.axis === 'y2' && domain2 ? domain2 : domain;
  const vStops = valueStops(st, dom);
  const stops = vStops ?? st.gradient;
  const paint = stops ? `url(#${gid})` : s.color;
  const defs = stops
    ? svg`<defs><linearGradient id=${gid} gradientUnits="userSpaceOnUse" x1=${vStops ? 0 : left} x2=${vStops ? 0 : left + pw} y1=${vStops ? top : 0} y2=${vStops ? top + ph : 0}>${stops.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient></defs>`
    : nothing;
  return { paint, defs };
}

/** Clipped copies of the line that restyle given x ranges. */
function renderRangeLines(
  scene: LineScene,
  s: ResolvedSeries,
  d: string,
  clipId: string,
  width: number | undefined,
) {
  const ranges = s.stroke.ranges;
  if (!ranges?.length) return nothing;
  return ranges.map((r, ri) => {
    const x0 = scene.xAt(r.from);
    const x1 = scene.xAt(r.to);
    const rd = dashArray(r.stroke.dash);
    return svg`<clipPath id=${`${clipId}-${ri}`}><rect x=${x0} y=${scene.top} width=${Math.max(0, x1 - x0)} height=${scene.ph}></rect></clipPath><path class="line range" part="line" d=${d} stroke=${r.stroke.color ?? s.color} stroke-width=${r.stroke.width ?? width ?? nothing} stroke-opacity=${r.stroke.opacity ?? nothing} stroke-dasharray=${rd || nothing} clip-path=${`url(#${clipId}-${ri})`} data-range=${ri}></path>`;
  });
}

/** One line element per pair of points, styled by the `segment` callback. */
function renderSegments(
  scene: LineScene,
  s: ResolvedSeries,
  at: (v: number) => number,
  width: number | undefined,
) {
  const segment = s.stroke.segment!;
  return s.points.flatMap((p, i) => {
    const q = s.points[i + 1];
    if (!p || !q || p.value === null || q.value === null) return [];
    const o = segment(
      { index: p.index, value: p.value },
      { index: q.index, value: q.value },
    );
    const sd = dashArray(o?.dash ?? s.stroke.dash);
    return [
      svg`<line class="line segment" part="line" x1=${scene.xAt(p.index)} y1=${at(p.value)} x2=${scene.xAt(q.index)} y2=${at(q.value)} stroke=${o?.color ?? s.color} stroke-width=${o?.width ?? width ?? nothing} stroke-dasharray=${sd || nothing}></line>`,
    ];
  });
}

/** The line, ranges, gradient and markers of one series. */
export function renderSeries(scene: LineScene, s: ResolvedSeries) {
  if (!s.visible || s.noLine) return nothing;
  const { chart, xAt, yAt, yAt2, tops } = scene;
  const at = s.axis === 'y2' ? yAt2 : yAt;
  const top1 = tops.get(s.id);
  const pts = s.points.map((p, i) => {
    const v = top1 ? top1[i] : (p?.value ?? null);
    return p && v !== null && v !== undefined
      ? { x: xAt(p.index), y: at(v) }
      : null;
  });
  const d = getLinePath(s, pts);
  const st = s.stroke;
  const dash = dashArray(st.dash);
  const dim = chart.emphasized !== undefined && chart.emphasized !== s.id;
  const marks = renderSeriesMarkers(scene, s, at, top1);
  const flow = st.flow && chart.animated && !!dash;
  const gid = getSeriesGradientId(scene, s);
  const { paint, defs } = renderGradient(scene, s, gid);
  const stateStyle =
    chart.emphasized === s.id
      ? st.states?.emphasized
      : dim
        ? st.states?.dimmed
        : undefined;
  const width = stateStyle?.width ?? st.width;
  const opacity = stateStyle?.opacity ?? st.opacity;
  if (st.segment)
    return svg`<g class="series" data-series=${s.id} aria-hidden="true">${renderSegments(scene, s, at, width)}${marks}</g>`;
  const rangeLines = renderRangeLines(scene, s, d, `${gid}-clip`, width);
  return svg`<g class="series ${dim && !stateStyle ? 'dimmed' : ''} ${chart.emphasized === s.id ? 'emphasized' : ''}" data-series=${s.id} aria-hidden="true">
  <path class="line ${chart.animated && !flow ? 'draw' : ''} ${flow ? 'flow' : ''}" part="line" pathLength=${dash ? nothing : 1} d=${d} stroke=${paint} stroke-width=${width ?? nothing} stroke-opacity=${opacity ?? nothing} shape-rendering=${st.crisp ? 'crispEdges' : nothing} stroke-dasharray=${dash || nothing} stroke-dashoffset=${st.dashOffset ?? nothing} stroke-linecap=${st.cap ?? nothing} stroke-linejoin=${st.join ?? nothing} stroke-miterlimit=${st.miterLimit ?? nothing} data-curve=${s.curve} style=${`--war-linechart-duration:${chart.duration}ms`}></path>${rangeLines}${defs}${marks}</g>`;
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
    const y = at(top1 ? (top1[p.index] ?? p.raw!) : p.raw!);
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
