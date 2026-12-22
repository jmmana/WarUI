import { hasFeatureFailed } from '../../base/feature-failure.js';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { PieChartHost } from './pie-chart-host.js';
import type { Slice } from './pie-chart-types.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { polar } from './pie-chart-geometry.js';
import type * as Labels from './features/labels.js';
import type * as Layouts from './features/layouts.js';

/** Shared numbers every slice layout of the pie chart needs. */
export interface LayoutContext {
  chart: PieChartHost;
  marks: WarChartMark[];
  radius: number;
  hole: number;
  sign: number;
  origin: number;
}

/** Sums the shown values of some marks. */
export function computeShownSum(chart: PieChartHost, list: WarChartMark[]): number {
  return list.reduce((a, m) => a + chart.shownValue(m), 0);
}

/** Lays marks out one after another around an arc. */
export function resolveArcSlices(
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

/** Tells whether the slices need one of the ring, sunburst, series or rose layouts. */
function hasSpecialLayout(chart: PieChartHost): boolean {
  return ['rings', 'sunburst', 'rose'].includes(chart.type) || Boolean(chart.series?.length);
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
  // Without the layouts chunk the marks still show, as a plain pie.
  if (hasSpecialLayout(chart) && !hasFeatureFailed(chart, 'layouts'))
    return chart.feature<typeof Layouts>('layouts')?.resolveSpecialLayout(context) ?? [];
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

/** Label text for the pie chart: empty until a label mode loads the feature. */
export function getLabelText(
  chart: PieChartHost,
  mark: WarChartMark,
  rank: number,
): string {
  return chart.feature<typeof Labels>('labels')?.getLabelText(chart, mark, rank) ?? '';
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
