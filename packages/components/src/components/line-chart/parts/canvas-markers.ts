import type { LineChartHost } from '../line-chart-host.js';
import {
  renderLineMarkers,
  resolveLineMarkerColor,
} from '../line-chart-marker-canvas.js';
import { renderCanvasLines } from './canvas-lines.js';
import { applyPixelRatioWatch } from './pixel-ratio.js';

export { getSimplifiedLine } from './simplify.js';

const OUTLINE = 'var(--war-linechart-bg, var(--war-color-surface))';

const watched = new WeakSet<LineChartHost>();

/** The canvas holds colors, so it is painted again when the theme around it changes. */
function handleThemeChanges(chart: LineChartHost): void {
  if (watched.has(chart)) return;
  watched.add(chart);
  const scheme = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  const observer = new MutationObserver(() => repaint());
  const repaint = () => {
    if (chart.isConnected) return renderMarkerCanvas(chart);
    observer.disconnect();
    scheme?.removeEventListener('change', repaint);
    watched.delete(chart);
  };
  observer.observe(document.documentElement, {
    subtree: true,
    attributeFilter: ['data-war-theme'],
  });
  scheme?.addEventListener('change', repaint);
}

/** Draws the lines and the markers on the canvas element of the chart, sharp on any screen. */
export function renderMarkerCanvas(chart: LineChartHost): void {
  const cv =
    chart.renderRoot.querySelector<HTMLCanvasElement>('.marker-canvas');
  const ctx = cv?.getContext?.('2d');
  if (!cv || !ctx) return;
  handleThemeChanges(chart);
  applyPixelRatioWatch(chart);
  const ratio = globalThis.devicePixelRatio || 1;
  const width = Number(cv.getAttribute('data-width'));
  const height = Number(cv.getAttribute('data-height'));
  // Setting the size also clears the canvas.
  cv.width = Math.round(width * ratio);
  cv.height = Math.round(height * ratio);
  cv.style.width = `${width}px`;
  cv.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  renderCanvasLines(ctx, chart.renderRoot);
  // As in the drawing: a marker without its own outline gets the background's.
  const marks = chart.markPos.map((m) =>
    m.shape === 'cross'
      ? { ...m, stroke: m.stroke ?? m.fill }
      : { ...m, stroke: m.stroke ?? OUTLINE },
  );
  renderLineMarkers(
    ctx,
    marks,
    (c) => resolveLineMarkerColor(chart, c),
    chart.selectedKeys,
  );
}
