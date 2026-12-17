import { html, nothing, svg, type SVGTemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { field, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { WarHeatmapCellContext } from './heatmap-types.js';
import { mix, clamp } from './heatmap-constants.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmap } from './war-heatmap.js';


import { computeHeatmapGeom, renderHeatmapCells, renderHeatmapTiles } from './heatmap-draw-cells.js';
import { renderHeatmapAxes, renderHeatmapOverlays } from './heatmap-draw-axes.js';

/** Draws the complete heatmap SVG including cells, axes, marginals, dendrogram, and titles. */
export function draw(host: HeatmapHost, marks: WarChartMark[], box: ChartBox): SVGTemplateResult {
  const geom = computeHeatmapGeom(host, box);
  if (host.tiles) {
    const tiled = renderHeatmapTiles(host, geom);
    if (tiled.length) return tiled[0]!;
  }
  const out: SVGTemplateResult[] = [];
  const cells = renderHeatmapCells(host, marks, geom);
  renderHeatmapAxes(host, geom, box, out);
  renderHeatmapOverlays(host, geom, box, out);
  const { g, x0, top, width, height, w, h, maxX, maxY, dx, dy } = geom;
  const clip = `${host.uid}-clip`;
  return svg`
    <defs>
      <clipPath id=${clip}><rect x=${x0} y=${top} width=${Math.max(0, width)} height=${Math.max(0, height)}></rect></clipPath>
      <pattern id="${host.uid}-none" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" style="stroke:var(--war-color-border);fill:none"></path></pattern>
    </defs>
    ${host.backgroundImage ? svg`<image part="background" href=${host.backgroundImage} x=${x0} y=${top} width=${w * g.columns.length} height=${h * g.rows.length} preserveAspectRatio="none"></image>` : ''}
    <g
      part="cells"
      clip-path="url(#${clip})"
      @keydown=${(e: KeyboardEvent) => host.walk(e)}
      @dblclick=${(e: Event) => {
        const key = host.keyAt(e);
        if (key) host.emit('item-activate', { key });
      }}
      @pointerdown=${(e: Event) => {
        if (host.brush) host.brushing = host.keyAt(e);
      }}
      @pointerup=${(e: Event) => {
        const key = host.keyAt(e);
        if (host.brush && key && host.brushing && key !== host.brushing)
          host.selectRange(host.brushing, key);
      }}
      @wheel=${(e: WheelEvent) => {
        if (!maxX && !maxY) return;
        e.preventDefault();
        host.scrollX = Math.min(maxX, Math.max(0, dx + e.deltaX));
        host.scrollY = Math.min(maxY, Math.max(0, dy + e.deltaY));
      }}
    >${cells}</g>
    ${out}`;
}


/** Renders categorical swatches for the heatmap scale legend. */
function renderCategoryScale(host: HeatmapHost) {
  return Object.entries(host.categoryColors!).map(
        ([name, color]) =>
          html`<span
            style="display:inline-flex;gap:0.25rem;align-items:center"
          >
            <i
              style=${styleMap({ background: color, width: '0.8em', height: '0.8em' })}
            ></i
            >${name}
          </span>`,
      );
}

/** Renders interactive threshold buttons for the heatmap scale legend. */
function renderThresholdScale(host: HeatmapHost) {
  return host.thresholds!.map(
          (t) =>
            html`<button
              type="button"
              @click=${() => {
                const next = host.thresholds!.map((o) => o.from)
                  .filter((f) => f > t.from)
                  .sort((a, b) => a - b)[0];
                const range: [number, number] = [
                  t.from,
                  next === undefined ? Infinity : next - 1e-9,
                ];
                host.setRange(host.valueRange?.[0] === t.from ? null : range);
              }}
              aria-pressed=${String(host.valueRange?.[0] === t.from)}
            >
              <i
                style=${styleMap({ display: 'inline-block', background: t.color, width: '0.8em', height: '0.8em' })}
              ></i>
              ${t.label ?? `≥ ${host.formatValue(t.from)}`}
            </button>`,
        );
}

/** Renders the continuous color ramp bar and ticks for the heatmap scale legend. */
function renderContinuousScale(host: HeatmapHost, low: number, high: number, rtl: boolean) {
  return html`<span
            role="img"
            aria-label="Colour scale from ${host.formatValue(low)} to ${host.formatValue(high)}"
            style=${styleMap({
              display: 'inline-block',
              width: '12rem',
              height: '0.75rem',
              border: '1px solid var(--war-color-border)',
              background: `linear-gradient(to ${rtl ? 'left' : 'right'}, ${Array.from(
                { length: host.classes || 9 },
                (_, i) => {
                  const n = host.classes || 9;
                  const color = host.ramp(i / (n - 1));
                  return host.classes
                    ? `${color} ${(i / n) * 100}% ${((i + 1) / n) * 100}%`
                    : color;
                },
              ).join(', ')})`,
            })}
          ></span>
          <span
            style="display:flex;justify-content:space-between;width:12rem"
          >
            ${Array.from({ length: host.legendTicks }, (_, i) => {
              const at = i / (host.legendTicks - 1 || 1);
              return html`<bdi
                >${host.formatValue(Math.round((low + (high - low) * at) * 100) / 100)}</bdi
              >`;
            })}
          </span>`;
}

/** Executes renderScale for WarHeatmap. */
export function renderScale(host: HeatmapHost) {
  if (host.scaleLegend === 'none' || !host.numbers.length) return nothing;
  const [low, high] = host.getDomain();
  const title =
    host.legendTitle ||
    (host.secondaryField ? host.valueField : '') ||
    (typeof host.combine === 'string' && host.timeField !== 'time'
      ? host.combine
      : '');
  const rtl = host.direction === 'rtl';
  const body = host.categoryColors ? renderCategoryScale(host) : host.thresholds ? renderThresholdScale(host) : renderContinuousScale(host, low, high, rtl);
  return html`<div
    part="scale"
    dir=${rtl ? 'rtl' : 'ltr'}
    style="display:flex;flex-wrap:wrap;gap:0.5rem;font-size:0.8em;flex-direction:${host.thresholds || host.categoryColors ? 'row' : 'column'}"
  >
    ${title ? html`<strong>${title}</strong>` : nothing}${body}
  </div>`;
}

