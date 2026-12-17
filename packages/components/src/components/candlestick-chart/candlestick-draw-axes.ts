import { html, nothing, svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { defaultFields, readCandles } from './candle-data.js';
import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';


import type { CandlePaneLayout, CandlePriceScale } from './candlestick-draw-scale.js';

/** Renders pane frames, price gridlines, price labels, and watermark. */
export function renderCandleFrameAndPriceAxis(host: CandlestickChartHost, box: ChartBox, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { x0, width, main, paneLabel } = layout;
  const { lo, hi, inv, axisX, anchor, fmt, num } = scale;
  // Panes frame, grid and price axis.
  for (const pane of host.panes) {
    out.push(
      svg`<g part="pane" data-pane=${pane.id} role="group" tabindex="-1" aria-label=${paneLabel(pane.id)}>
        <rect x=${x0} y=${pane.top} width=${width} height=${pane.height} style="fill:none;stroke:var(--war-color-border)"></rect></g>`,
    );
  }
  for (let t = 0; t <= 4; t++) {
    const v = lo + ((hi - lo) * t) / 4;
    const yy = main.top + (1 - t / 4) * main.height;
    if (host.showGrid)
      out.push(
        svg`<path d="M${x0} ${yy}H${x0 + width}" style="stroke:var(--war-color-border);stroke-dasharray:2 4"></path>`,
      );
    out.push(
      svg`<text part="axis" x=${axisX} y=${yy} text-anchor=${anchor} dominant-baseline="central" style=${num}>${fmt(v)}</text>`,
    );
  }
  if (host.watermark || host.symbol)
    out.push(
      svg`<text aria-hidden="true" x=${x0 + width / 2} y=${main.top + main.height / 2} text-anchor="middle" dominant-baseline="central" style="font-size:3em;font-weight:700;opacity:0.08">${host.watermark || host.symbol}</text>`,
    );

}

/** Renders time-axis ticks and date/month labels across the visible candle window. */
export function renderCandleTimeAxis(host: CandlestickChartHost, box: ChartBox, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { w, navH, timeH, slot, xs, main } = layout;
  const { num } = scale;
  // Time axis, with date labels where the day changes.
  const every = Math.max(1, Math.ceil(70 / Math.max(slot, 1)));
  let prevDay = '';
  let lastMonth = -1;
  w.forEach((c, i) => {
    const l = host.local(c.t);
    const newDay = l.day !== prevDay;
    const monthly = host.step >= 864e5;
    const month = Number(l.day.slice(5, 7));
    if (host.sessionLines && newDay && i && !monthly)
      out.push(
        svg`<path part="session-line" aria-hidden="true" d="M${xs[i]!.x} ${main.top}V${host.panes.at(-1)!.top + host.panes.at(-1)!.height}" style="stroke:var(--war-color-border)"></path>`,
      );
    if (i % every === 0 || (!monthly && newDay)) {
      const label = monthly
        ? month !== lastMonth
          ? new Intl.DateTimeFormat(host.resolvedLocale, {
              timeZone: host.timeZone,
              month: 'short',
              day: 'numeric',
            }).format(c.t)
          : new Intl.DateTimeFormat(host.resolvedLocale, {
              timeZone: host.timeZone,
              day: 'numeric',
            }).format(c.t)
        : newDay
          ? new Intl.DateTimeFormat(host.resolvedLocale, {
              timeZone: host.timeZone,
              month: 'short',
              day: 'numeric',
            }).format(c.t)
          : host.time(c.t);
      out.push(
        svg`<text part="axis" x=${xs[i]!.x + xs[i]!.w / 2} y=${box.height - navH - 8} text-anchor="middle" style=${num}>${label}</text>`,
      );
    }
    prevDay = l.day;
    lastMonth = month;
  });

}

/** Renders volume bars in either the dedicated volume pane or main pane overlay. */
export function renderCandleVolume(host: CandlestickChartHost, marks: WarChartMark[], layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { w, xs, main } = layout;
  const { axisX, anchor } = scale;
  // Volume.
  const vol = host.panes.find((p) => p.id === 'volume');
  const vmax = Math.max(...w.map((c) => c.v), 1);
  if (host.volumeMode !== 'none') {
    const area = vol ?? {
      top: main.top + main.height * 0.8,
      height: main.height * 0.2,
    };
    w.forEach((c, i) => {
      const h = (c.v / vmax) * area.height;
      out.push(
        svg`<rect part="volume" aria-hidden="true" x=${xs[i]!.x + 1} y=${area.top + area.height - h} width=${Math.max(1, xs[i]!.w - 2)} height=${h} style="fill:${marks[i]!.color};opacity:${vol ? 0.8 : 0.3}"></rect>`,
      );
    });
    if (vol)
      out.push(
        svg`<text part="axis" x=${axisX} y=${vol.top + 8} text-anchor=${anchor}>${host.formatValue(vmax)}</text>`,
      );
  }

}
