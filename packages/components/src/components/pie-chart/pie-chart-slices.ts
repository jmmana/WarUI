import type { ChartBox } from '../chart-kit/chart-element.js';
import type { PieChartHost } from './pie-chart-host.js';
import type { Slice } from './pie-chart-types.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { polar } from './pie-chart-geometry.js';

/** Shared numbers every slice layout of the pie chart needs. */
interface LayoutContext {
  chart: PieChartHost;
  marks: WarChartMark[];
  radius: number;
  hole: number;
  sign: number;
  origin: number;
}

/** Sums the shown values of some marks. */
function computeShownSum(chart: PieChartHost, list: WarChartMark[]): number {
  return list.reduce((a, m) => a + chart.shownValue(m), 0);
}

/** Lays marks out one after another around an arc. */
function resolveArcSlices(
  context: LayoutContext,
  list: WarChartMark[],
  inner: number,
  outer: number,
  from: number,
  span: number,
  whole: number,
): Slice[] {
  const { chart, sign, origin } = context;
  let at = from;
  return list.map((mark) => {
    const size = whole > 0 ? (chart.shownValue(mark) / whole) * span : 0;
    const a = origin + sign * at;
    const b = origin + sign * (at + size);
    at += size;
    return { mark, from: Math.min(a, b), to: Math.max(a, b), inner, outer };
  });
}

/** Layout of the rings type: one ring per mark. */
function resolveRingsLayout(context: LayoutContext): Slice[] {
  const { chart, marks, radius, hole, sign, origin } = context;
  const width = (radius - hole) / Math.max(1, marks.length);
  const whole = chart.total ?? 100;
  return marks.map((mark, i) => {
    const outer = radius - i * width;
    const share = Math.min(1, chart.shownValue(mark) / whole);
    const end = origin + sign * share * chart.span;
    return {
      mark,
      from: Math.min(origin, end),
      to: Math.max(origin, end),
      inner: outer - width * 0.8,
      outer,
    };
  });
}

/** Layout of the sunburst type: one ring per depth level. */
function resolveSunburstLayout(context: LayoutContext): Slice[] {
  const { chart, marks, radius, hole } = context;
  const depth = (m: WarChartMark) => m.key.split('/').length;
  const levels = Math.max(1, ...marks.map(depth));
  const width = (radius - hole) / levels;
  const placed: Slice[] = [];
  const place = (parent: string, from: number, span: number) => {
    const level = parent ? parent.split('/').length : 0;
    const children = marks.filter(
      (m) =>
        depth(m) === level + 1 && (!parent || m.key.startsWith(`${parent}/`)),
    );
    let at = from;
    for (const slice of resolveArcSlices(
      context,
      children,
      hole + level * width,
      hole + (level + 1) * width,
      from,
      span,
      computeShownSum(chart, children),
    )) {
      placed.push(slice);
      const size = slice.to - slice.from;
      place(slice.mark.key, at, size);
      at += size;
    }
  };
  place('', 0, chart.span);
  return placed;
}

/** Layout of several series: one ring per series. */
function resolveSeriesLayout(context: LayoutContext, names: string[]): Slice[] {
  const { chart, marks, radius, hole } = context;
  const width = (radius - hole) / names.length;
  return names.flatMap((name, i) => {
    const own = marks.filter((m) => m.series === name);
    return resolveArcSlices(
      context,
      own,
      hole + i * width,
      hole + (i + 1) * width - 2,
      0,
      chart.span,
      chart.total ?? computeShownSum(chart, own),
    );
  });
}

/** Layout of the rose type: equal angles, radius by value. */
function resolveRoseLayout(context: LayoutContext): Slice[] {
  const { chart, marks, radius, hole, sign, origin } = context;
  const max = Math.max(...marks.map((m) => m.value), 0);
  const step = chart.span / Math.max(1, marks.length);
  return marks.map((mark, i) => ({
    mark,
    from: origin + (sign > 0 ? i : -i - 1) * step,
    to: origin + (sign > 0 ? i + 1 : -i) * step,
    inner: hole,
    // The area, not the radius, is proportional to the value.
    outer: Math.sqrt(
      hole ** 2 +
        (radius ** 2 - hole ** 2) * (max ? chart.shownValue(mark) / max : 0),
    ),
  }));
}

/** Layout for the pie chart. */
export function resolveLayout(
  chart: PieChartHost,
  marks: WarChartMark[],
  radius: number,
): Slice[] {
  const context: LayoutContext = {
    chart,
    marks,
    radius,
    hole: radius * chart.hole,
    sign: chart.counterClockwise ? -1 : 1,
    origin: chart.start + chart.rotation,
  };
  if (chart.type === 'rings') return resolveRingsLayout(context);
  if (chart.type === 'sunburst') return resolveSunburstLayout(context);
  if (chart.series?.length)
    return resolveSeriesLayout(
      context,
      chart.series.map((s) => s.name),
    );
  if (chart.type === 'rose') return resolveRoseLayout(context);
  return resolveArcSlices(
    context,
    marks,
    context.hole,
    radius,
    0,
    chart.span,
    chart.total ?? computeShownSum(chart, marks),
  );
}

/** Label text for the pie chart. */
export function getLabelText(
  chart: PieChartHost,
  mark: WarChartMark,
  rank: number,
): string {
  if (chart.labelFormat) return chart.labelFormat(mark);
  const value = chart.formatValue(mark.value);
  const percent = chart.formatPercent(
    mark.percent ?? 0,
    chart.percentPrecision,
  );
  return {
    label: mark.label,
    value,
    percent,
    'label-percent': `${mark.label} ${percent}`,
    'label-value': `${mark.label} ${value}`,
    rank: `#${rank} ${mark.label}`,
  }[chart.labelContent];
}

/** Center for the pie chart. */
export function getCenter(
  chart: PieChartHost,
  box: ChartBox,
): [number, number, number] {
  const side = chart.labels === 'outside' ? Math.min(90, box.width * 0.24) : 0;
  const pad = chart.explodeOffset + (chart.labels === 'outside' ? 12 : 0);
  // Extent of the swept arc around the centre, so a semicircle uses its box.
  const angles = [
    chart.start,
    chart.start + chart.span,
    0,
    90,
    180,
    270,
  ].filter((a) => (((a - chart.start) % 360) + 360) % 360 <= chart.span);
  const points = [[0, 0], ...angles.map((a) => polar(0, 0, 1, a))];
  const xs = points.map((p) => p[0]!);
  const ys = points.map((p) => p[1]!);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const r = Math.max(
    8,
    Math.min(
      (box.width - 2 * (side + pad)) / (maxX - minX),
      (box.height - 2 * pad) / (maxY - minY),
    ),
  );
  return [
    box.width / 2 - ((minX + maxX) / 2) * r,
    box.height / 2 - ((minY + maxY) / 2) * r,
    r,
  ];
}
