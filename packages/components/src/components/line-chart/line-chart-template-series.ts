import { nothing, svg } from 'lit';
import { renderSeriesMarkers } from './line-chart-template-marks.js';
import type { ResolvedSeries, XY } from './line-chart-core-types.js';
import { dashArray, linearPath, runs } from './line-chart-path-text.js';
import {
  type LineScene,
  getSeriesGradientId,
  getStepEnds,
  isDimmed,
} from './line-chart-scene.js';
import { type LineChartParts, getLinePart } from './line-chart-parts.js';
import { getStylePart } from './line-chart-records.js';
import { lineChartDecimate } from './line-chart-decimate.js';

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
  const path = getLinePath(scene, drawn, shown, curves, styled?.runs);
  const d = getStylePart(chart)?.getCrispPath(chart, s, path) ?? path;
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
  const body =
    sides ??
    svg`<path class="line ${draw} ${flow ? 'flow' : ''}" part="line" pathLength=${dash ? nothing : 1} d=${d} stroke=${paint} stroke-width=${width ?? nothing} stroke-opacity=${opacity ?? nothing} shape-rendering=${st.crisp ? 'crispEdges' : nothing} stroke-dasharray=${dash || nothing} stroke-dashoffset=${st.dashOffset ?? nothing} stroke-linecap=${st.cap ?? nothing} stroke-linejoin=${st.join ?? nothing} stroke-miterlimit=${st.miterLimit ?? nothing} data-curve=${s.curve} style=${`--war-linechart-duration:${chart.duration}ms${st.flowStyle ?? ''}`}></path>`;
  return svg`${look?.renderClippedLine(scene, s, gid, body) ?? body}${rangeLines}${extras}`;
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
    return svg`<g class="series" data-series=${s.id} visibility=${hidden} aria-hidden="true">${rich.renderSegments(scene, s, at, width, gid)}${marks}</g>`;
  return svg`<g class="series ${dim && !stateStyle ? 'dimmed' : ''} ${chart.emphasized === s.id ? 'emphasized' : ''}" data-series=${s.id} data-curve=${s.curve} visibility=${hidden} aria-hidden="true">
  ${renderLineBody(scene, s, at, { d, gid, paint, width, opacity, dash, flow, rich, styled })}${defs}${marks}</g>`;
}
