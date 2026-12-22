/** Value axes, bands and reference lines of the `war-bar-chart` annotation layer. */
import { nothing, svg } from 'lit';

import {
  computeAcross,
  severityColors,
  getLineStyle,
} from './bar-chart-annotations-style.js';

import type {
  WarBarChartBand,
  WarBarChartReferenceLine,
  WarBarChartValueAxisRef,
} from './bar-chart-annotation-types.js';
import type { Geometry } from './bar-chart-annotations.js';

/** Scale and domain of the primary axis or of an entry of `valueAxes`. */
export function getOf(
  g: Geometry,
  axes: WarBarChartValueAxisRef[],
  id: string | undefined,
) {
  const axis = axes.find((a) => a.id === id);
  const bound = g.axes?.find((a) => a.id === id);
  if (bound) return { scale: bound.scale, low: bound.low, high: bound.high };
  if (!axis || axis.min === undefined || axis.max === undefined)
    return { scale: g.scale, low: g.low, high: g.high };
  const { plot, horizontal } = g;
  const [min, max] = [axis.min, axis.max];
  const span = max - min || 1;
  return {
    low: min,
    high: max,
    scale: (v: number) => {
      const share = (v - min) / span;
      return horizontal
        ? plot.x + share * plot.width
        : plot.y + plot.height * (1 - share);
    },
  };
}

export interface Handlers {
  down: (kind: 'line' | 'annotation', id: string, event: PointerEvent) => void;
  act: (
    kind: 'line' | 'annotation' | 'band',
    id: string,
    type: 'click' | 'hover',
  ) => void;
  edit: (id: string) => void;
  /** Keyboard handle of editable thresholds. */
  editable?: (id: string) => boolean;
  key?: (id: string, event: KeyboardEvent) => void;
}

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
  off: string;
};

/** Computes the rectangle of a category band, or undefined when its categories are gone. */
function computeCategoryBand(
  g: Geometry,
  band: WarBarChartBand,
): Rect | undefined {
  const { plot, horizontal } = g;
  const first = g.categories.indexOf(band.fromCategory ?? '');
  const last = g.categories.indexOf(band.toCategory ?? band.fromCategory ?? '');
  if (first < 0 || last < 0) return undefined;
  const start = Math.min(g.bandStart(first), g.bandStart(last));
  const size = Math.abs(g.bandStart(last) - g.bandStart(first)) + g.band;
  return horizontal
    ? { x: plot.x, y: start, width: plot.width, height: size, off: '' }
    : { x: start, y: plot.y, width: size, height: plot.height, off: '' };
}

/** Computes the rectangle of a value band and whether it lies off the axis. */
function computeValueBand(
  g: Geometry,
  band: WarBarChartBand,
  axes: WarBarChartValueAxisRef[],
): Rect {
  const { plot, horizontal } = g;
  let off = '';
  const axis = getOf(g, axes, band.axisId);
  const from = band.from ?? axis.low;
  const to = band.to ?? axis.high;
  if (Math.min(from, to) > axis.high) off = '▲';
  if (Math.max(from, to) < axis.low) off = '▼';
  const clamp = (v: number) =>
    axis.scale(Math.min(axis.high, Math.max(axis.low, v)));
  const start = Math.min(clamp(from), clamp(to));
  const size = Math.abs(clamp(to) - clamp(from));
  return horizontal
    ? { x: start, y: plot.y, width: size, height: plot.height, off }
    : { x: plot.x, y: start, width: plot.width, height: size, off };
}

/** Renders one band, or its off-screen marker. */
function renderBand(
  g: Geometry,
  band: WarBarChartBand,
  axes: WarBarChartValueAxisRef[],
  handlers: Handlers,
) {
  const { plot } = g;
  const rect =
    band.axis === 'category'
      ? computeCategoryBand(g, band)
      : computeValueBand(g, band, axes);
  if (!rect) return nothing;
  const { x, y, width, height, off } = rect;
  if (off)
    return band.offscreenIndicator === false
      ? nothing
      : svg`<text class="offscreen" data-ref=${band.id}
          x=${plot.x + plot.width - 4} y=${off === '▲' ? plot.y + 12 : plot.y + plot.height - 4}
          text-anchor="end">${off} ${band.label ?? band.id}</text>`;
  return svg`<g class="band-group" data-ref=${band.id}
    @click=${() => handlers.act('band', band.id, 'click')}>
    <rect class="value-band" x=${x} y=${y} width=${width} height=${height}
      style="fill:${band.fill ?? 'var(--war-color-info)'};fill-opacity:${band.opacity ?? 0.15}">
      ${band.tooltip ? svg`<title>${band.tooltip}</title>` : nothing}
    </rect>
    ${
      band.label
        ? svg`<text class="annotation-text" x=${x + 4} y=${y + 12}>${band.label}</text>`
        : nothing
    }
  </g>`;
}

/** Renders the value and category bands. */
export function renderBands(
  g: Geometry,
  bands: WarBarChartBand[],
  axes: WarBarChartValueAxisRef[],
  handlers: Handlers,
) {
  return bands.map((band) => renderBand(g, band, axes, handlers));
}

/** Renders the marker of a reference line outside the axis range. */
function renderOffscreenLine(
  g: Geometry,
  line: WarBarChartReferenceLine,
  axis: { high: number },
  color: string,
  text: string,
) {
  const { plot } = g;
  if (line.offscreenIndicator === false) return nothing;
  const up = line.value > axis.high;
  return svg`<text class="offscreen" data-ref=${line.id} style="fill:${color}"
    x=${plot.x + plot.width - 4} y=${up ? plot.y + 12 : plot.y + plot.height - 4}
    text-anchor="end">${up ? '▲' : '▼'} ${text || line.id} ${line.value}</text>`;
}

/** Renders one reference line with its hit area and label. */
function renderReferenceLine(
  g: Geometry,
  line: WarBarChartReferenceLine,
  axes: WarBarChartValueAxisRef[],
  handlers: Handlers,
) {
  const { plot, horizontal } = g;
  const axis = getOf(g, axes, line.axisId);
  const text = line.label?.text ?? '';
  const color = severityColors[line.severity!] ?? 'var(--war-color-on-surface)';
  if (line.value > axis.high || line.value < axis.low)
    return renderOffscreenLine(g, line, axis, color, text);
  const at = axis.scale(line.value);
  const where = line.label?.position ?? 'end';
  const share = where === 'start' ? 0 : where === 'center' ? 0.5 : 1;
  const anchor =
    where === 'start' ? 'start' : where === 'center' ? 'middle' : 'end';
  const editable = handlers.editable?.(line.id) ?? false;
  return svg`<g class="reference ${line.draggable || editable ? 'draggable' : ''}" data-ref=${line.id}
    role=${editable ? 'slider' : nothing}
    tabindex=${editable ? '0' : nothing}
    aria-label=${editable ? text || line.id : nothing}
    aria-valuemin=${editable ? axis.low : nothing}
    aria-valuemax=${editable ? axis.high : nothing}
    aria-valuenow=${editable ? line.value : nothing}
    @keydown=${editable ? (e: KeyboardEvent) => handlers.key?.(line.id, e) : nothing}
    data-severity=${line.severity ?? nothing}
    @pointerdown=${(e: PointerEvent) => handlers.down('line', line.id, e)}
    @pointerenter=${() => handlers.act('line', line.id, 'hover')}
    @click=${() => handlers.act('line', line.id, 'click')}>
    ${line.tooltip ? svg`<title>${line.tooltip}</title>` : nothing}
    ${computeAcross(g, at, 'reference-line', `stroke:${color};stroke-width:1.5;${getLineStyle(line.style)}`)}
    ${computeAcross(g, at, 'reference-hit')}
    ${
      text
        ? svg`<text class="annotation-text"
            x=${horizontal ? at + 4 : plot.x + plot.width * share}
            y=${horizontal ? plot.y + 12 + (plot.height - 16) * share : at - 4}
            text-anchor=${horizontal ? 'start' : anchor}>${text}</text>`
        : nothing
    }
  </g>`;
}

/** Renders the reference lines in z-order. */
export function renderReferenceLines(
  g: Geometry,
  lines: WarBarChartReferenceLine[],
  axes: WarBarChartValueAxisRef[],
  handlers: Handlers,
) {
  return [...lines]
    .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
    .map((line) => renderReferenceLine(g, line, axes, handlers));
}
