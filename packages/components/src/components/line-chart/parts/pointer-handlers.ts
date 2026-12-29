import { getTimePart, lineParts } from '../line-chart-parts.js';
import { getBandPadding } from './band-padding.js';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineMarkerPos } from '../line-chart-marker-core.js';
import {
  applySelectionClear,
  togglePoint,
} from '../line-chart-point-selection.js';

/** Converts a pointer position into drawing coordinates. */
export function getSvgPoint(
  chart: LineChartHost,
  clientX: number,
  clientY: number,
  svgEl: SVGSVGElement,
): { x: number; y: number } {
  const box = svgEl.getBoundingClientRect();
  const k = box.width ? chart.chartWidth / box.width : 1;
  return { x: (clientX - box.left) * k, y: (clientY - box.top) * k };
}

/** Nearest marker to a point in svg units. With `radius` only markers within it count. */
export function getNearestMarker(
  list: readonly LineMarkerPos[],
  x: number,
  y: number,
  radius?: number,
): LineMarkerPos | undefined {
  let best: LineMarkerPos | undefined;
  let bd = Infinity;
  for (const m of list) {
    if (!m.visible) continue;
    const d = Math.hypot(m.x - x, m.y - y);
    if (d < bd) {
      bd = d;
      best = m;
    }
  }
  return best && (radius === undefined || bd <= radius) ? best : undefined;
}

/** The category under the pointer, in either orientation. */
function getPointedIndex(
  chart: LineChartHost,
  event: MouseEvent,
): number | undefined {
  const svgEl = event.currentTarget as unknown as SVGSVGElement;
  return chart.orientation === 'horizontal' && chart.resolved.categories.length
    ? getRowAt(chart, event.clientY, svgEl)
    : getIndexAt(chart, event.clientX, svgEl);
}

/** Where a tap opened the tooltip, so the next one there closes it. */
const tapped = new WeakMap<LineChartHost, number>();

/**
 * A click with no tooltip open is a tap: a finger leaves the drawing before it
 * clicks, a mouse stays on it.
 */
function handleTap(chart: LineChartHost, event: MouseEvent): void {
  if (chart.active !== undefined || chart.tooltipMode === 'none') return;
  const index = getPointedIndex(chart, event);
  const isAgain = index !== undefined && tapped.get(chart) === index;
  if (isAgain || index === undefined) return void tapped.delete(chart);
  tapped.set(chart, index);
  chart.active = index;
}

/** On click for the line chart. */
export function handleClick(chart: LineChartHost, event: MouseEvent): void {
  handleTap(chart, event);
  const mode = chart.markers?.selection;
  if (!mode || mode === 'none') return;
  const pt = getSvgPoint(
    chart,
    event.clientX,
    event.clientY,
    event.currentTarget as unknown as SVGSVGElement,
  );
  const hit = getNearestMarker(
    chart.markPos,
    pt.x,
    pt.y,
    chart.markers?.hitRadius ?? 12,
  );
  if (hit) togglePoint(chart, hit.seriesId, hit.index);
  else if (mode === 'single') applySelectionClear(chart);
}

/** Writes the spoken text of one point of one series. */
export function emitAnnouncement(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  const s = chart.resolved.series.find((x) => x.id === seriesId);
  const p = s?.points[index];
  if (!s || !p) return;
  // An axis the app calls `category` is heard by its category first.
  const named =
    chart.xAxis?.type === 'category'
      ? `${p.category}, ${s.name}`
      : `${s.name}, ${p.category}`;
  const note = lineParts.axis?.getClampNote(chart, s, p.value);
  chart.announcement = `${named}: ${p.value ?? ''}${note ? `, ${note}` : ''}`;
}

/** The category index under the pointer when the categories run down the side. */
function getRowAt(
  chart: LineChartHost,
  clientY: number,
  svgEl: SVGSVGElement,
): number {
  const n = chart.resolved.categories.length;
  const { y } = getSvgPoint(chart, 0, clientY, svgEl);
  // Instants are not evenly spaced. The time part adds the left edge of the
  // plot to what it is given, so that is taken off first.
  const near = getTimePart(chart)?.getNearestIndex(
    chart,
    y - chart.plotBox.left,
  );
  if (near !== undefined) return near;
  const share = (y - chart.plotBox.top) / chart.plotBox.height;
  const isEdge = chart.xAxis?.placement === 'edge' && n > 1;
  const row = isEdge ? Math.round(share * (n - 1)) : Math.floor(share * n);
  return Math.max(0, Math.min(n - 1, row));
}

/** Finds the category index under a horizontal pointer position. */
export function getIndexAt(
  chart: LineChartHost,
  clientX: number,
  svgEl: SVGSVGElement,
): number | undefined {
  const n = chart.resolved.categories.length;
  if (!n) return undefined;
  const box = svgEl.getBoundingClientRect();
  const scale = box.width ? chart.chartWidth / box.width : 1;
  const x = (clientX - box.left) * scale - chart.plotBox.left;
  const near =
    lineParts.zoom?.getNearestIndex(chart, x) ??
    getTimePart(chart)?.getNearestIndex(chart, x);
  if (near !== undefined) return near;
  const padding = getBandPadding(chart.xAxis?.bandPadding);
  if (padding !== undefined) {
    const at = (x / chart.plotBox.width) * (n - 1 + 2 * padding);
    return Math.max(0, Math.min(n - 1, Math.round(at - padding)));
  }
  const edge = chart.xAxis?.placement === 'edge';
  const i =
    edge && n > 1
      ? Math.round((x / chart.plotBox.width) * (n - 1))
      : Math.floor((x / chart.plotBox.width) * n);
  return Math.max(0, Math.min(n - 1, i));
}

/** Hides the shared tooltip and forgets the series picked with the keyboard. */
export function handleLeave(chart: LineChartHost): void {
  chart.keySeries = undefined;
  chart.active = undefined;
}

/** On move for the line chart. */
export function handleMove(chart: LineChartHost, event: PointerEvent): void {
  if (chart.tooltipMode === 'none') return;
  const mk = chart.markers;
  if (mk && (mk.hitRadius !== undefined || mk.snap === false)) {
    const pt = getSvgPoint(
      chart,
      event.clientX,
      event.clientY,
      event.currentTarget as unknown as SVGSVGElement,
    );
    const hit = getNearestMarker(
      chart.markPos,
      pt.x,
      pt.y,
      mk.snap === false ? (mk.hitRadius ?? 8) : undefined,
    );
    chart.active = hit?.index;
    return;
  }
  chart.active = getPointedIndex(chart, event);
}

const TURNED: Record<string, string> = {
  ArrowDown: 'ArrowRight',
  ArrowUp: 'ArrowLeft',
  ArrowRight: 'ArrowDown',
  ArrowLeft: 'ArrowUp',
};

/** On key for the line chart. */
export function handleKey(chart: LineChartHost, event: KeyboardEvent): void {
  if (!chart.keyboard) return;
  const n = chart.resolved.categories.length;
  if (!n) return;
  const isTurned = chart.orientation === 'horizontal';
  // Down the side, the arrows along the categories and across the series swap.
  const key = isTurned ? (TURNED[event.key] ?? event.key) : event.key;
  // The arrows follow the data: both a right to left chart and a reversed axis
  // draw the categories the other way.
  const isMirrored =
    (!isTurned && chart.direction === 'rtl') !==
    (chart.xAxis?.reverse === true);
  let next: number | undefined;
  if (key === 'ArrowRight' || key === 'ArrowLeft') {
    const step = (key === 'ArrowRight') === isMirrored ? -1 : 1;
    const from = chart.active ?? (step > 0 ? -1 : n);
    next = Math.max(0, Math.min(n - 1, from + step));
  } else if (key === 'ArrowUp' || key === 'ArrowDown') {
    const vis = chart.resolved.series.filter((x) => x.visible);
    if (!vis.length) return;
    const at = vis.findIndex((x) => x.id === chart.keySeries);
    const step = key === 'ArrowDown' ? 1 : -1;
    const pick = vis[(at + step + vis.length * 2) % vis.length]!;
    chart.keySeries = pick.id;
    event.preventDefault();
    if (chart.active === undefined) chart.active = 0;
    emitAnnouncement(chart, pick.id, chart.active);
    return;
  } else if (key === 'Enter' || key === ' ') {
    const sid =
      chart.keySeries ?? chart.resolved.series.find((x) => x.visible)?.id;
    if (sid && chart.active !== undefined && chart.markers?.selection) {
      event.preventDefault();
      togglePoint(chart, sid, chart.active);
    }
    return;
  } else if (key === 'Home') next = 0;
  else if (key === 'End') next = n - 1;
  else if (key === 'Escape') {
    chart.active = undefined;
    return;
  } else return;
  event.preventDefault();
  chart.active = Math.max(0, Math.min(n - 1, next));
  chart.keySeries ??= chart.resolved.series.find((x) => x.visible)?.id;
  if (chart.keySeries) emitAnnouncement(chart, chart.keySeries, chart.active);
}
