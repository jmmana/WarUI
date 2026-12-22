import type { LineChartHost } from '../line-chart-host.js';
import {
  type LineMarkerPos,
  lineChartPointKey,
} from '../line-chart-markers.js';
import {
  formatNumber as f,
  getMarkerPath as markerPath,
} from '../line-chart-paths.js';

/** Resolves a css colour that may use `var()` or `color-mix()` into a value canvas accepts. */
function resolveMarkerColor(host: Element, css: string): string {
  const probe = document.createElement('span');
  probe.style.color = css;
  host.append(probe);
  const out = getComputedStyle(probe).color;
  probe.remove();
  return out || css;
}

/** Draws markers on a 2d context; used when the point count passes the canvas threshold. */
function renderMarkerShapes(
  ctx: CanvasRenderingContext2D,
  list: readonly LineMarkerPos[],
  resolve: (css: string) => string,
  selected: ReadonlySet<string>,
): void {
  const cache = new Map<string, string>();
  const col = (c: string): string => {
    let v = cache.get(c);
    if (v === undefined) {
      v = resolve(c);
      cache.set(c, v);
    }
    return v;
  };
  for (const m of list) {
    if (!m.visible) continue;
    const isSel = selected.has(lineChartPointKey(m.seriesId, m.index));
    const r = isSel ? m.r * 1.5 : m.r;
    const path = new Path2D(
      m.shape === 'circle'
        ? `M${f(m.x - r)} ${f(m.y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0z`
        : markerPath(m.shape, m.x, m.y, r),
    );
    ctx.fillStyle = col(m.fill);
    ctx.strokeStyle = col(m.stroke ?? m.color);
    ctx.lineWidth = isSel ? 2 : (m.strokeWidth ?? 1);
    if (m.shape !== 'cross') ctx.fill(path);
    ctx.stroke(path);
  }
}

/** Draws the markers on the canvas element of the chart. */
export function renderMarkerCanvas(chart: LineChartHost): void {
  const cv =
    chart.renderRoot.querySelector<HTMLCanvasElement>('.marker-canvas');
  const ctx = cv?.getContext?.('2d');
  if (!cv || !ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  renderMarkerShapes(
    ctx,
    chart.markPos,
    (c) => resolveMarkerColor(chart, c),
    chart.selectedKeys,
  );
}
