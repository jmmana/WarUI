/** The marker options of `war-line-chart`: shapes, symbols, sizes and per-point looks. */
import { getExtent } from '../../base/get-extent.js';
import { nothing, svg, type TemplateResult } from 'lit';
import { markerPath } from './line-chart-marker-path.js';

export { renderStyledSwatch } from './line-chart-legend-swatch.js';
import { readField, toNumber } from './line-chart-fields.js';
import type { LinePoint, ResolvedSeries } from './line-chart-core-types.js';
import {
  getMarkerAttributes,
  type LineMarkerContext,
  type LineMarkerPos,
  type LineMarkerStyle,
  renderCircleMarker,
  type RenderMarkerInput,
} from './line-chart-marker-core.js';

const formatCoordinate = (n: number): string =>
  String(Math.round(n * 100) / 100);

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
export function getPointMarker(datum: unknown): LineMarkerStyle {
  if (!datum || typeof datum !== 'object') return {};
  const m = (datum as { marker?: unknown }).marker;
  return m && typeof m === 'object' ? m : {};
}

/** Merges override layers in order; undefined values never replace a defined one. */
export function getMergedMarker(
  ...layers: (LineMarkerStyle | undefined | null)[]
): LineMarkerStyle {
  const out: Record<string, unknown> = {};
  for (const layer of layers)
    for (const [k, v] of Object.entries(layer ?? {}))
      if (v !== undefined) out[k] = v;
  return out;
}

/** One marker as an svg template: built-in shape, registered symbol or render-callback result. */
export function renderMarker(m: RenderMarkerInput): TemplateResult {
  const common = getMarkerAttributes(m);
  const { cls } = common;
  const symbolD = m.custom?.path ?? m.symbols?.[m.shape];
  if (m.custom?.href) {
    const s = m.custom.size ?? m.size;
    return svg`<image class=${cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} href=${m.custom.href} x=${m.cx - s / 2} y=${m.cy - s / 2} width=${s} height=${s}></image>`;
  }
  if (symbolD) {
    const s = m.custom?.size ?? m.size;
    return svg`<path class=${cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-shape=${m.shape} data-custom="true" data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} d=${symbolD} transform=${`translate(${formatCoordinate(m.cx - s / 2)} ${formatCoordinate(m.cy - s / 2)}) scale(${s})`} vector-effect="non-scaling-stroke" fill=${m.fill} stroke=${m.stroke ?? nothing} stroke-width=${m.strokeWidth ?? nothing} opacity=${m.opacity ?? nothing}></path>`;
  }
  if (m.shape === 'circle') return renderCircleMarker(m);
  const cross = m.shape === 'cross';
  return svg`<path class=${cls} part="marker" data-kind=${common.kind} data-mode=${common.mode} data-shape=${m.shape} data-series=${common.sid} data-index=${common.idx} data-selected=${common.sel} data-anim=${common.anim} d=${markerPath(m.shape, m.cx, m.cy, m.size / 2)} fill=${cross ? 'none' : m.fill} stroke=${cross ? (m.stroke ?? m.fill) : (m.stroke ?? nothing)} stroke-width=${m.strokeWidth ?? nothing} opacity=${m.opacity ?? nothing}></path>`;
}

type SeriesMarkers = ResolvedSeries['markers'];

/** Size of each marker from `sizeField`, scaled into `sizeRange`; undefined without it. */
export function createSizeResolver(
  mk: SeriesMarkers,
  valid: LinePoint[],
): (index: number) => number | undefined {
  const sizes = mk.sizeField
    ? valid.map((p) => toNumber(readField(p.datum, mk.sizeField!)))
    : [];
  const nums = sizes.filter((v): v is number => v !== null);
  const [low, high] = mk.sizeRange ?? [4, 16];
  const [smin, smax] = getExtent(nums);
  return (index) => {
    const value = sizes[index];
    if (!mk.sizeField || value === null || value === undefined)
      return undefined;
    return smax === smin
      ? low
      : low + ((value - smin) / (smax - smin)) * (high - low);
  };
}

/** Position and look of a marker after per-point and `style` overrides. */
export function resolveMarkerLook(
  s: ResolvedSeries,
  p: LinePoint,
  sized: number | undefined,
  isSpecial: boolean,
  mctx: LineMarkerContext,
  at: [number, number],
) {
  const mk = s.markers;
  const hc = !!mk.highContrast;
  let size = sized ?? mk.size;
  if (isSpecial) size *= mk.highlight?.scale ?? 1.6;
  if (hc) size = Math.max(size, 9);
  const ov = getMergedMarker(mk.style?.(mctx), getPointMarker(p.datum));
  const baseShape =
    hc && mk.shape === 'circle' && !mk.cycle
      ? LINE_CHART_HC_SHAPES[s.slot % LINE_CHART_HC_SHAPES.length]!
      : mk.shape;
  const pos: LineMarkerPos = {
    seriesId: s.id,
    index: p.index,
    x: at[0],
    y: at[1],
    r: (ov.size ?? size) / 2,
    color: s.color,
    shape: ov.shape ?? baseShape,
    fill: ov.fill ?? mk.fill ?? s.color,
    stroke: ov.stroke ?? mk.stroke ?? undefined,
    strokeWidth: ov.strokeWidth ?? (hc ? 2 : mk.strokeWidth),
    visible: ov.visible !== false,
  };
  return { ov, pos };
}

/** The legend marker in the shape of its series. */
export function renderLegendMarker(
  s: ResolvedSeries,
  input: RenderMarkerInput,
): TemplateResult {
  const mk = s.markers;
  const isCycled = mk.highContrast && mk.shape === 'circle' && !mk.cycle;
  const shape = isCycled
    ? LINE_CHART_HC_SHAPES[s.slot % LINE_CHART_HC_SHAPES.length]!
    : mk.shape;
  return renderMarker({ ...input, shape });
}
