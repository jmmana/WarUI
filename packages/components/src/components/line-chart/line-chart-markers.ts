/** Marker helpers for `war-line-chart`: custom symbols, per-point overrides, nearest-point search and canvas drawing. */
import { nothing, svg, type TemplateResult } from 'lit';
import { markerPath } from './line-chart-core.js';

const f = (n: number): string => String(Math.round(n * 100) / 100);

export interface LineMarkerStyle {
  shape?: string;
  size?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  visible?: boolean;
}
export interface LineMarkerContext {
  seriesId: string;
  index: number;
  category: string;
  value: number;
  datum: unknown;
}
/** Result of a `render` callback: a path in the unit box, or an image url. */
export interface LineMarkerRender {
  path?: string;
  href?: string;
  size?: number;
}
export interface LineMarkerPos {
  seriesId: string;
  index: number;
  x: number;
  y: number;
  r: number;
  color: string;
  shape: string;
  fill: string;
  stroke: string | undefined;
  strokeWidth: number | undefined;
  visible: boolean;
}

/** Shapes used by high contrast mode when a series sets none. */
export const LINE_CHART_HC_SHAPES = [
  'circle',
  'square',
  'diamond',
  'triangle',
  'triangleDown',
  'cross',
];

/** Reads a per-point override from `datum.marker`; anything that is not an object is ignored. */
export function lineChartPointMarker(datum: unknown): LineMarkerStyle {
  if (!datum || typeof datum !== 'object') return {};
  const m = (datum as { marker?: unknown }).marker;
  return m && typeof m === 'object' ? m : {};
}

/** Merges override layers in order; undefined values never replace a defined one. */
export function lineChartMergeMarker(
  ...layers: (LineMarkerStyle | undefined | null)[]
): LineMarkerStyle {
  const out: Record<string, unknown> = {};
  for (const layer of layers)
    for (const [k, v] of Object.entries(layer ?? {}))
      if (v !== undefined) out[k] = v;
  return out;
}

/** Nearest marker to a point in svg units. With `radius` only markers within it count. */
export function lineChartNearest(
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

export const lineChartPointKey = (seriesId: string, index: number): string =>
  `${seriesId}|${index}`;

export interface RenderMarkerInput {
  shape: string;
  symbols?: Record<string, string>;
  custom?: LineMarkerRender | undefined;
  cx: number;
  cy: number;
  size: number;
  fill: string;
  stroke?: string | undefined;
  strokeWidth?: number | undefined;
  opacity?: number | undefined;
  kind: string;
  mode: string;
  seriesId: string;
  index: number;
  selected: boolean;
  anim: string | undefined;
  /** Replaces the `marker` class, for legend icons. */
  cls?: string;
}

/** One marker as an svg template: built-in shape, registered symbol or render-callback result. */
export function lineChartRenderMarker(m: RenderMarkerInput): TemplateResult {
  const common = {
    kind: m.kind,
    mode: m.mode,
    sid: m.seriesId,
    idx: m.index,
    sel: m.selected ? 'true' : nothing,
    anim: m.anim && m.anim !== 'none' ? m.anim : nothing,
  };
  const cls = `${m.cls ?? 'marker'}${m.selected ? ' selected' : ''}`;
  const symbolD = m.custom?.path ?? m.symbols?.[m.shape];
  if (m.custom?.href) {
    const s = m.custom.size ?? m.size;
    return svg`<image class=${cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} href=${m.custom.href} x=${m.cx - s / 2} y=${m.cy - s / 2} width=${s} height=${s}></image>`;
  }
  if (symbolD) {
    const s = m.custom?.size ?? m.size;
    return svg`<path class=${cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-shape=${m.shape} data-custom="true" data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} d=${symbolD} transform=${`translate(${f(m.cx - s / 2)} ${f(m.cy - s / 2)}) scale(${s})`} vector-effect="non-scaling-stroke" fill=${m.fill} stroke=${m.stroke ?? nothing} stroke-width=${m.strokeWidth ?? nothing} opacity=${m.opacity ?? nothing}></path>`;
  }
  if (m.shape === 'circle')
    return svg`<circle class=${cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} cx=${m.cx} cy=${m.cy} r=${m.size / 2} fill=${m.fill} stroke=${m.stroke ?? nothing} stroke-width=${m.strokeWidth ?? nothing} opacity=${m.opacity ?? nothing}></circle>`;
  const cross = m.shape === 'cross';
  return svg`<path class=${cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-shape=${m.shape} data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} d=${markerPath(m.shape, m.cx, m.cy, m.size / 2)} fill=${cross ? 'none' : m.fill} stroke=${cross ? (m.stroke ?? m.fill) : (m.stroke ?? nothing)} stroke-width=${m.strokeWidth ?? nothing} opacity=${m.opacity ?? nothing}></path>`;
}

/** Resolves a css colour that may use `var()` or `color-mix()` into a value canvas accepts. */
export function lineChartResolveColor(host: Element, css: string): string {
  const probe = document.createElement('span');
  probe.style.color = css;
  host.append(probe);
  const out = getComputedStyle(probe).color;
  probe.remove();
  return out || css;
}

/** Draws markers on a 2d context; used when the point count passes the canvas threshold. */
export function lineChartDrawMarkers(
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
