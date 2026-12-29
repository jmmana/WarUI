/** The band of a box zoom: drawn while dragged, then zoomed to. */
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartBoxZoomDetail } from '../line-chart-zoom-types.js';
import { applyUserSpan } from './zoom-apply.js';
import { getShownWindow, type ZoomDrag } from './zoom-state.js';
import { applyYZoom, getValueAxes,
  getYRange, getYShare, isZoomAxis } from './zoom-y.js';

/** The ends of a band in px of the drawing, held inside the plot, in order. */
export function getBoxEnds(
  chart: LineChartHost,
  drag: ZoomDrag,
  clientX: number,
): [number, number] {
  const box = drag.svg.getBoundingClientRect();
  const k = box.width ? chart.chartWidth / box.width : 1;
  const { left, width } = chart.plotBox;
  const [from, to] = [drag.x, clientX]
    .map((x) => Math.max(left, Math.min(left + width, (x - box.left) * k)))
    .sort((a, b) => a - b) as [number, number];
  return [from, to];
}

/** The top and bottom of a band, as shares of the plot from its bottom. */
function getBoxHeights(
  chart: LineChartHost,
  drag: ZoomDrag,
  clientY: number | undefined,
): [number, number] | undefined {
  if (drag.y === undefined || clientY === undefined) return undefined;
  const [a, b] = [drag.y, clientY].map((y) => getYShare(chart, drag.svg, y));
  return [Math.min(a!, b!), Math.max(a!, b!)];
}

/** Removes the band. */
export function applyBoxRemoval(chart: LineChartHost): void {
  chart.renderRoot.querySelector('.zoom-box')?.remove();
}

/** Draws the band over the full height of the plot. */
export function renderBox(
  chart: LineChartHost,
  drag: ZoomDrag,
  [from, to]: [number, number],
  clientY?: number,
): void {
  const frame = chart.renderRoot.querySelector<HTMLElement>('.frame');
  if (!frame) return;
  let band = frame.querySelector<HTMLElement>('.zoom-box');
  if (!band) {
    band = document.createElement('div');
    band.className = 'zoom-box';
    band.setAttribute('part', 'zoom-box');
    band.setAttribute('aria-hidden', 'true');
    const { fill, stroke } = chart.zoom?.box?.style ?? {};
    band.style.background = fill ?? '';
    band.style.borderColor = stroke ?? '';
    frame.append(band);
  }
  const svgBox = drag.svg.getBoundingClientRect();
  const frameBox = frame.getBoundingClientRect();
  const k = svgBox.width ? svgBox.width / chart.chartWidth : 1;
  const { top, height } = chart.plotBox as { top: number; height: number };
  const [low, high] = getBoxHeights(chart, drag, clientY) ?? [0, 1];
  Object.assign(band.style, {
    left: `${svgBox.left - frameBox.left + from * k}px`,
    top: `${svgBox.top - frameBox.top + (top + (1 - high) * height) * k}px`,
    width: `${(to - from) * k}px`,
    height: `${(high - low) * height * k}px`,
  });
}

/** Zooms to a released band, widened around its middle up to `minRange`. */
export function applyBoxZoom(
  chart: LineChartHost,
  drag: ZoomDrag,
  [from, to]: [number, number],
  clientY?: number,
): void {
  const least = chart.zoom?.box?.minSize ?? 8;
  const tall = getBoxHeights(chart, drag, clientY);
  const isAcross = isZoomAxis(chart, 'x');
  if (isAcross && to - from < least) return;
  if (tall) {
    const [low, high] = tall;
    if ((high - low) * chart.plotBox.height < least) return;
    // Around the middle of the band, as it was when the press began.
    const id = getValueAxes(chart)[0]!;
    const [min, max] = drag.yFrom?.[id] ?? getYRange(chart, id);
    const [now, top] = getYRange(chart, id);
    const middle = min + ((low + high) / 2) * (max - min);
    applyYZoom(chart, high - low, (middle - now) / (top - now));
    if (!isAcross) return;
  }
  const { left, width } = chart.plotBox;
  const [start, end] = drag.from;
  const getShare = (x: number) => start + ((x - left) / width) * (end - start);
  const next: [number, number] = [getShare(from), getShare(to)];
  if (!applyUserSpan(chart, next, (next[0] + next[1]) / 2, 'box')) return;
  chart.emit<WarLineChartBoxZoomDetail>('box-zoom', {
    pixels: { from, to },
    ...getShownWindow(chart),
  });
}
