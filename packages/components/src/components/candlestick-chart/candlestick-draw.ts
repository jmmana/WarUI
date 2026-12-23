import { html, nothing, svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import './candle-data.js';
import type { CandlestickChartHost } from './candlestick-host.js';


import { computeCandleLayout, computeCandleScale } from './candlestick-draw-scale.js';
import { renderCandleFrameAndPriceAxis, renderCandleTimeAxis, renderCandleVolume } from './candlestick-draw-axes.js';
import { renderCandleBars, renderCandleAnnotations, renderCandleCrosshairAndNav } from './candlestick-draw-bars.js';

/** Draws the complete candlestick chart SVG by composing scale, axes, indicators, bars, and overlays. */
export function renderPlot(host: CandlestickChartHost, marks: WarChartMark[], box: ChartBox): SVGTemplateResult {
  const out: SVGTemplateResult[] = [];
  const layout = computeCandleLayout(host, box);
  const scale = computeCandleScale(host, box, layout);
  renderCandleFrameAndPriceAxis(host, box, layout, scale, out);
  renderCandleTimeAxis(host, box, layout, scale, out);
  renderCandleVolume(host, marks, layout, scale, out);
  const indicators =
    host.feature<typeof import('./features/indicators.js')>('indicators');
  indicators?.renderPriceIndicators(host, layout, scale, out);
  host
    .feature<typeof import('./features/annotations.js')>('annotations')
    ?.renderComparedSeries(host, layout, scale, out);
  indicators?.renderOwnPaneIndicators(host, layout, scale, out);
  renderCandleBars(host, marks, box, layout, scale, out);
  renderCandleAnnotations(host, layout, scale, out);
  renderCandleCrosshairAndNav(host, marks, box, layout, scale, out);
  const { x0, slot } = layout;
  return svg`
    <rect part="background" x="0" y="0" width=${box.width} height=${box.height} style="fill:transparent"
      @click=${(e: MouseEvent) => {
        if (host.tool === 'none') {
          host.picked = '';
          return;
        }
        const p = host.local2(e);
        const i = Math.round((p.x - x0) / slot - 0.5) + host.start;
        const price = host.priceOf?.(p.y);
        if (price !== undefined) void host.placePoint(host.timeAt(i), price);
      }}></rect>
    <g
      @pointermove=${(e: PointerEvent) => host.moved(e)}
      @pointerdown=${(e: PointerEvent) => {
        const p = host.local2(e);
        host.pointers.set(e.pointerId, p.x);
        host.dragFrom = { x: p.x, offset: host.offset };
      }}
      @pointerup=${(e: PointerEvent) => {
        host.pointers.delete(e.pointerId);
        host.dragFrom = null;
      }}
      @pointerleave=${() => (host.cursor = null)}
      @wheel=${(e: WheelEvent) => host.wheel(e)}
      @keydown=${(e: KeyboardEvent) => host.keys(e)}
    >${out}</g>`;
}


/** Executes renderRanges for WarCandlestickChart. */
export function renderRanges(host: CandlestickChartHost) {
  if (!host.ranges?.length) return nothing;
  return html`<div
    part="ranges"
    role="group"
    aria-label="Range"
    style="display:flex;flex-wrap:wrap;gap:0.25rem;margin-block:0.25rem"
  >
    ${host.ranges.map(
      (r) =>
        html`<button type="button" @click=${() => host.setRange(r)}>
          ${r}
        </button>`,
    )}
  </div>`;
}

export { renderPlot as draw };
