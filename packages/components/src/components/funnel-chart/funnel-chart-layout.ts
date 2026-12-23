import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { FunnelChartHost } from './funnel-chart-host.js';

/** Sizes and positions shared by every stage of one funnel drawing. */
export interface FunnelLayout {
  readonly box: ChartBox;
  readonly count: number;
  readonly isFlat: boolean;
  readonly isRtl: boolean;
  readonly isBeside: boolean;
  readonly mainSize: number;
  readonly room: number;
  readonly crossSize: number;
  readonly centre: number;
  readonly max: number;
  readonly gap: number;
  readonly scale: number;
  readonly lengths: number[];
  readonly widths: number[];
}

/** Returns the cross-axis size of the drawing and the centre line of the stages. */
function resolveCross(host: FunnelChartHost, room: number) {
  const isBeside = host.labels === 'beside';
  const isSide = Boolean(host.compareData) && host.compare === 'side';
  const isRtl = host.direction === 'rtl';
  const crossSize = isBeside ? room * 0.55 : isSide ? room * 0.46 : room;
  const centre = isBeside
    ? isRtl
      ? room - crossSize / 2
      : crossSize / 2
    : isSide
      ? room * 0.27
      : room / 2;
  return { isBeside, isRtl, crossSize, centre };
}

/** Computes the width of every stage from its value, sizing mode and neck. */
function computeWidths(
  host: FunnelChartHost,
  values: number[],
  max: number,
  crossSize: number,
): number[] {
  const count = values.length;
  return values.map((value, i) => {
    const share = Math.max(0, value) / max;
    // With width and height both following the square root, area follows value.
    const scaled = host.sizing === 'area' ? Math.sqrt(share) : share;
    const own = Math.max(host.minSize, scaled * (crossSize - 8));
    if (!host.neck || i < count - host.neck) return own;
    return Math.max(
      host.minSize,
      (values[count - host.neck]! / max) * (crossSize - 8),
    );
  });
}

/** Computes the length of every stage along the main axis. */
function computeLengths(
  host: FunnelChartHost,
  values: number[],
  usable: number,
): number[] {
  const sum = values.reduce((a, b) => a + b, 0) || 1;
  const roots = values.reduce((a, b) => a + Math.sqrt(b), 0) || 1;
  return values.map((value) =>
    host.sizing === 'area'
      ? Math.max(14, (Math.sqrt(value) / roots) * usable)
      : host.heights === 'value'
        ? Math.max(14, (value / sum) * usable)
        : usable / values.length,
  );
}

/** Computes the layout of the whole funnel for the shown stages. */
export function computeFunnelLayout(
  host: FunnelChartHost,
  marks: WarChartMark[],
  box: ChartBox,
): FunnelLayout {
  const count = marks.length;
  const isFlat = host.horizontal;
  // `main` runs along the stages, `cross` across them.
  const mainSize = isFlat ? box.width : box.height;
  const room = isFlat ? box.height : box.width;
  const { isBeside, isRtl, crossSize, centre } = resolveCross(host, room);
  const values = marks.map((m) => host.shownValue(m));
  const earlier = marks.map((m) => host.compareValue(m) ?? 0);
  const targets = marks.map((m) => host.targetOf(m) ?? 0);
  const max = Math.max(...values, ...earlier, ...targets, 1e-9);
  const gap = host.connectors ? Math.max(host.gap, 18) : host.gap;
  const usable = mainSize - gap * (count - 1);
  const lengths = computeLengths(host, values, usable);
  const scale = usable / lengths.reduce((a, b) => a + b, 0);
  const widths = computeWidths(host, values, max, crossSize);
  return {
    box,
    count,
    isFlat,
    isRtl,
    isBeside,
    mainSize,
    room,
    crossSize,
    centre,
    max,
    gap,
    scale,
    lengths,
    widths,
  };
}

/** Formats a point of the drawing from its main and cross coordinates. */
export function formatFunnelPoint(
  layout: FunnelLayout,
  main: number,
  cross: number,
): string {
  const { isFlat, isRtl, box } = layout;
  return isFlat
    ? `${isRtl ? box.width - main : main} ${cross}`
    : `${cross} ${main}`;
}

/** Builds the path of a stage between two main-axis positions and two widths. */
export function buildFunnelShape(
  host: FunnelChartHost,
  layout: FunnelLayout,
  from: number,
  to: number,
  top: number,
  bottom: number,
): string {
  const point = (main: number, cross: number) =>
    formatFunnelPoint(layout, main, cross);
  const a = [layout.centre - top / 2, layout.centre + top / 2];
  const b = [layout.centre - bottom / 2, layout.centre + bottom / 2];
  const mid = (from + to) / 2;
  return host.curved
    ? `M${point(from, a[0]!)}L${point(from, a[1]!)}C${point(mid, a[1]!)} ${point(mid, b[1]!)} ${point(to, b[1]!)}L${point(to, b[0]!)}C${point(mid, b[0]!)} ${point(mid, a[0]!)} ${point(from, a[0]!)}Z`
    : `M${point(from, a[0]!)}L${point(from, a[1]!)}L${point(to, b[1]!)}L${point(to, b[0]!)}Z`;
}
