import { type LineMarkerPos, getPointKey } from './line-chart-marker-core.js';
import { getMarkerPath as markerPath } from './line-chart-marker-path.js';
import { formatNumber as f } from './line-chart-path-text.js';

/** Resolves a css colour that may use `var()` or `color-mix()` into a value canvas accepts. */
export function resolveLineMarkerColor(host: Element, css: string): string {
  const probe = document.createElement('span');
  probe.style.color = css;
  // Inside the shadow root: the series colors are declared on the host.
  (host.shadowRoot ?? host).append(probe);
  const out = getComputedStyle(probe).color;
  probe.remove();
  return out || css;
}

/** Draws markers on a 2d context; used when the point count passes the canvas threshold. */
export function renderLineMarkers(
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
    const isSel = selected.has(getPointKey(m.seriesId, m.index));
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

export { resolveLineMarkerColor as lineChartResolveColor };
export { renderLineMarkers as lineChartDrawMarkers };
