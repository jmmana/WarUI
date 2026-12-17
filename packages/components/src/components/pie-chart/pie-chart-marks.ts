import { type ChartBox, seriesColor } from '../chart-kit/chart-element.js';
import type { PieChartHost } from './pie-chart-host.js';
import { type SVGTemplateResult, svg } from 'lit';
import type { Slice } from './pie-chart-types.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { applyPreparation, getWarnings } from './pie-chart-data.js';
import { arcPath, polar, spread } from './pie-chart-geometry.js';
import { getCenter, getLabelText, resolveLayout } from './pie-chart-slices.js';

/** Build marks for the pie chart. */
export function getMarks(
  chart: PieChartHost,
  records: unknown[],
): WarChartMark[] {
  chart.warnings = [];
  let marks: WarChartMark[];
  if (chart.series?.length)
    marks = chart.series.flatMap((s) =>
      applyPreparation(chart, s.data).map((m) => ({
        ...m,
        series: s.name,
        key: `${s.name}/${m.label}`,
      })),
    );
  else if (chart.type === 'sunburst') {
    const walk = (list: WarChartMark[], parent: string): WarChartMark[] =>
      list.flatMap((m) => {
        const key = parent ? `${parent}/${m.label}` : m.label;
        const children = m.children
          ? applyPreparation(chart, m.children).map((c) => ({
              ...c,
              color: m.color,
            }))
          : [];
        return [{ ...m, key }, ...walk(children, key)];
      });
    marks = walk(applyPreparation(chart, records), '');
  } else marks = applyPreparation(chart, records);
  const report = chart.warnings.join('\n');
  if (report && report !== chart.reported)
    chart.emit('data-warning', { warnings: getWarnings(chart) });
  chart.reported = report;
  return marks;
}

/** Legend key for the pie chart. */
export function getLegendKey(chart: PieChartHost, mark: WarChartMark): string {
  return chart.type === 'sunburst' ? mark.key.split('/')[0]! : mark.label;
}

/** Legend entries for the pie chart. */
export function getLegendEntries(chart: PieChartHost) {
  const seen = new Map<string, WarChartMark>();
  for (const m of chart.marks)
    if (!seen.has(getLegendKey(chart, m))) seen.set(getLegendKey(chart, m), m);
  return [...seen].map(([key, m], index) => ({
    index,
    label: key,
    color: m.color || seriesColor(index),
    hidden: chart.hiddenKeys.includes(key),
    active: chart.active === key,
    value: chart.legendValues ? chart.formatValue(m.value) : undefined,
  }));
}

/** Everything the slices of one pie chart draw share. */
interface DrawContext {
  chart: PieChartHost;
  marks: WarChartMark[];
  box: ChartBox;
  cx: number;
  cy: number;
  radius: number;
  top: number;
  ranked: WarChartMark[];
  outside: { slice: Slice; mid: number; y: number }[];
}

/** Renders the guide track behind a ring. */
function renderRingTrack(
  chart: PieChartHost,
  cx: number,
  cy: number,
  slice: Slice,
) {
  return chart.type === 'rings'
    ? svg`<path aria-hidden="true" d=${arcPath(cx, cy, slice.inner, slice.outer, chart.start, chart.start + chart.span)} fill="var(--war-chart-track-color, var(--war-color-border))" opacity="0.35"></path>`
    : '';
}

/** Gets the path of a slice, from the custom shape or the default arc. */
function getSlicePath(
  context: DrawContext,
  slice: Slice,
  from: number,
  to: number,
): string {
  const { chart, cx, cy } = context;
  return chart.sliceShape
    ? chart.sliceShape({
        cx,
        cy,
        inner: slice.inner,
        outer: slice.outer,
        from,
        to,
        mark: slice.mark,
      })
    : arcPath(cx, cy, slice.inner, slice.outer, from, to, chart.cornerRadius);
}

/** Renders one slice with its inside label and image. */
function renderSlice(context: DrawContext, slice: Slice, index: number) {
  const { chart, marks, cx, cy, radius, top, ranked, outside } = context;
  const { mark } = slice;
  const mid = (slice.from + slice.to) / 2;
  const span = slice.to - slice.from;
  const pad = span > chart.padAngle && span < 360 ? chart.padAngle / 2 : 0;
  const out =
    chart.exploded.includes(mark.key) ||
    chart.selected.includes(mark.key) ||
    (chart.highlightMax && mark.value === top);
  const [dx, dy] = out ? polar(0, 0, chart.explodeOffset, mid) : [0, 0];
  const d = getSlicePath(context, slice, slice.from + pad, slice.to - pad);
  const middle = (slice.inner + slice.outer) / (slice.inner ? 2 : 1.6);
  const [lx, ly] = polar(cx, cy, middle, mid);
  const labelled = (mark.percent ?? 0) >= chart.minLabelPercent;
  const rank = ranked.indexOf(mark) + 1;
  const image = chart.images?.[mark.label];
  if (labelled && chart.labels === 'outside')
    outside.push({ slice, mid, y: polar(cx, cy, radius + 10, mid)[1] });
  return svg`${renderRingTrack(chart, cx, cy, slice)}${chart.mark(
    mark,
    index,
    svg`<path class="shape" fill-rule="evenodd" d=${d} fill=${chart.fill(mark, marks.indexOf(mark))}></path>
        ${image ? svg`<image href=${image} x=${lx - 12} y=${ly - 12} width="24" height="24" aria-hidden="true"></image>` : ''}
        ${
          chart.labels === 'inside' && labelled
            ? svg`<text part="slice-label" aria-hidden="true" x=${lx} y=${ly} text-anchor="middle" dominant-baseline="middle"
                fill="var(--war-chart-label-color, var(--war-color-on-surface))" paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3">${getLabelText(chart, mark, rank)}</text>`
            : ''
        }`,
    dx || dy ? `translate(${dx} ${dy})` : '',
  )}`;
}

/** Renders the outside labels with their leader lines. */
function renderOutsideLabels(context: DrawContext): SVGTemplateResult[] {
  const { chart, box, cx, cy, radius, ranked, outside } = context;
  const drawn: SVGTemplateResult[] = [];
  for (const side of [1, -1]) {
    const own = outside.filter(
      (o) => (polar(0, 0, 1, o.mid)[0] >= 0 ? 1 : -1) === side,
    );
    const ys = spread(
      own.map((o) => o.y),
      15,
      8,
      box.height - 8,
    );
    own.forEach((o, i) => {
      const [ax, ay] = polar(cx, cy, o.slice.outer, o.mid);
      const [bx] = polar(cx, cy, radius + 10, o.mid);
      const x = cx + side * (radius + 14);
      const rank = ranked.indexOf(o.slice.mark) + 1;
      drawn.push(svg`<g aria-hidden="true" part="slice-label">
          <polyline class="grid-line" points="${ax},${ay} ${bx},${ys[i]} ${x},${ys[i]}"></polyline>
          <text x=${x + side * 3} y=${ys[i]!} dominant-baseline="middle" text-anchor=${side > 0 === (chart.direction === 'ltr') ? 'start' : 'end'}>${getLabelText(chart, o.slice.mark, rank)}</text></g>`);
    });
  }
  return drawn;
}

/** Draws the slices, outside labels and center content of the pie chart. */
export function renderChart(
  chart: PieChartHost,
  marks: WarChartMark[],
  box: ChartBox,
): SVGTemplateResult[] {
  const [cx, cy, radius] = getCenter(chart, box);
  const context: DrawContext = {
    chart,
    marks,
    box,
    cx,
    cy,
    radius,
    top: Math.max(0, ...marks.map((m) => m.value)),
    ranked: [...marks].sort((a, b) => b.value - a.value),
    outside: [],
  };
  const drawn = resolveLayout(chart, marks, radius).map((slice, index) =>
    renderSlice(context, slice, index),
  );
  drawn.push(...renderOutsideLabels(context));
  drawn.push(renderCenterContent(chart, marks, cx, cy));
  return drawn;
}

/** Center content for the pie chart. */
export function renderCenterContent(
  chart: PieChartHost,
  marks: WarChartMark[],
  cx: number,
  cy: number,
): SVGTemplateResult {
  if (!chart.centerValue && !chart.centerLabel) return svg``;
  const active =
    chart.centerValue === 'active'
      ? marks.find((m) => m.key === chart.active)
      : undefined;
  const computed =
    chart.centerValue === 'total' || chart.centerValue === 'active';
  const sum = marks.reduce((a, m) => a + chart.shownValue(m), 0);
  const value = computed
    ? chart.formatValue(active ? active.value : Math.round(sum * 100) / 100)
    : chart.centerValue;
  const label =
    active?.label ?? (chart.centerLabel || (computed ? chart.text.total : ''));
  const y = chart.type === 'semi' ? cy - 14 : cy;
  return svg`<g part="center" text-anchor="middle">
      <text x=${cx} y=${y} font-size="1.6em" font-weight="700">${value}</text>
      <text x=${cx} y=${y + 18}>${label}</text></g>`;
}
