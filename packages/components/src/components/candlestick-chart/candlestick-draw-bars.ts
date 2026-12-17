import type { WarCandlestickChartCandle } from './candle-data.js';
import type { WarCandlestickChartType } from './candlestick-types.js';
import { html, nothing, svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { defaultFields, readCandles } from './candle-data.js';
import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';


import type { CandlePaneLayout, CandlePriceScale } from './candlestick-draw-scale.js';

/** Renders line, area, or baseline series modes for the candlestick chart. */
function renderLineMode(host: CandlestickChartHost, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): boolean {
  const { w, x0, width, xs, main } = layout;
  const { py } = scale;
  // Candles.
  const type = host.chartType;
  const line = type === 'line' || type === 'area' || type === 'baseline';
  if (line) {
    const pts = w.map((c, i) => `${xs[i]!.x + xs[i]!.w / 2} ${py(c.c)}`);
    const first = py(w[0]?.c ?? 0);
    if (type === 'area')
      out.push(
        svg`<path aria-hidden="true" d="M${pts.join('L')}V${main.top + main.height}H${xs[0]?.x ?? 0}Z" style="fill:${host.line(0)};opacity:0.18"></path>`,
      );
    if (type === 'baseline') {
      const clip = `${host.uid}-base`;
      out.push(
        svg`<clipPath id="${clip}-up"><rect x=${x0} y=${main.top} width=${width} height=${Math.max(0, first - main.top)}></rect></clipPath>
          <clipPath id="${clip}-down"><rect x=${x0} y=${first} width=${width} height=${Math.max(0, main.top + main.height - first)}></rect></clipPath>
          <path d="M${pts.join('L')}" clip-path="url(#${clip}-up)" style="fill:none;stroke:${host.up};stroke-width:2"></path>
          <path d="M${pts.join('L')}" clip-path="url(#${clip}-down)" style="fill:none;stroke:${host.down};stroke-width:2"></path>
          <path aria-hidden="true" d="M${x0} ${first}H${x0 + width}" style="stroke:var(--war-color-on-surface);stroke-dasharray:4 3"></path>`,
      );
    } else
      out.push(
        svg`<path part="line" d="M${pts.join('L')}" style="fill:none;stroke:${host.line(0)};stroke-width:2"></path>`,
      );
  }
  return line;
}

/** Builds the SVG or canvas shape for one candlestick, OHLC, or line bar. */
function renderCandleBarShape(host: CandlestickChartHost, c: WarCandlestickChartCandle, type: WarCandlestickChartType, line: boolean, canvas: boolean, cx: number, sw: number, bw: number, color: string, hollow: boolean, pressure: number, top: number, bottom: number, py: (p: number) => number): SVGTemplateResult {
    let shape: SVGTemplateResult;
    if (canvas && !line) {
      // Painted on the canvas; the element left here takes the pointer and
      // keeps the candle reachable for keyboards and screen readers.
      host.paintItems.push({
        cx,
        high: py(c.h),
        low: py(c.l),
        top,
        bottom,
        body: bw,
        slot: sw,
        color,
        hollow,
        alpha: pressure,
        kind: type === 'ohlc' || type === 'hlc' ? type : 'candle',
        open: py(c.o),
        close: py(c.c),
      });
      shape = svg`<rect class="shape" x=${cx - Math.max(1, sw / 2)} y=${py(c.h)} width=${Math.max(1, sw)} height=${Math.max(1, py(c.l) - py(c.h))} style="fill:transparent"></rect>`;
    } else if (line)
      shape = svg`<circle class="shape" cx=${cx} cy=${py(c.c)} r=${Math.min(4, Math.max(1.5, sw / 3))} style="fill:${color}"></circle>`;
    else if (type === 'ohlc' || type === 'hlc')
      shape = svg`<path class="shape" d="M${cx} ${py(c.h)}V${py(c.l)}${type === 'ohlc' ? `M${cx - sw * 0.35} ${py(c.o)}H${cx}` : ''}M${cx} ${py(c.c)}H${cx + sw * 0.35}" style="stroke:${color};stroke-width:${Math.max(1, host.wickWidth)};fill:none"></path>`;
    else {
      const wick =
        type === 'renko' || type === 'linebreak'
          ? ''
          : `M${cx} ${py(c.h)}V${py(c.l)}`;
      shape = svg`<path d=${wick} style="stroke:${color};stroke-width:${host.wickWidth};fill:none"></path>
        <rect class="shape" x=${cx - bw / 2} y=${top} width=${bw} height=${Math.max(1, bottom - top)} style="fill:${hollow ? 'var(--war-color-surface)' : color};stroke:${color};opacity:${pressure}"></rect>`;
    }
  return shape;
}

/** Renders one candlestick, OHLC, hollow, or pattern-marked bar. */
function renderOneCandleBar(host: CandlestickChartHost, mark: WarChartMark, i: number, w: WarCandlestickChartCandle[], type: WarCandlestickChartType, line: boolean, avg: number, canvas: boolean, patterns: ReturnType<CandlestickChartHost['detected']>, xs: { x: number; w: number }[], py: (p: number) => number, out: SVGTemplateResult[]): void {
    const c = w[i]!;
    const { x, w: sw } = xs[i]!;
    const cx = x + sw / 2;
    const bw = Math.max(1, sw * host.bodyWidth);
    const color = mark.color;
    const rising = c.c >= c.o;
    const pressure =
      host.colorBy === 'pressure'
        ? 0.35 + 0.65 * Math.min(1, c.v / (avg * 1.5 || 1))
        : 1;
    const top = py(Math.max(c.o, c.c));
    const bottom = py(Math.min(c.o, c.c));
    const hollow = type === 'hollow' && rising;
    const shape = renderCandleBarShape(host, c, type, line, canvas, cx, sw, bw, color, hollow, pressure, top, bottom, py);
    const cue =
      host.directionCues && !line
        ? svg`<text aria-hidden="true" x=${cx} y=${rising ? py(c.h) - 3 : py(c.l) + 10} text-anchor="middle" style="font-size:0.7em;fill:${color}">${rising ? '▲' : '▼'}</text>`
        : '';
    const found = patterns.find((p) => p.index === i);
    const flag = found
      ? svg`<text part="pattern" aria-hidden="true" x=${cx} y=${py(c.l) + 22} text-anchor="middle" style="font-size:0.7em">${found.pattern}</text>`
      : '';
    out.push(host.mark(mark, i, svg`${shape}${cue}${flag}`));
}

/** Renders candlestick/OHLC/hollow/Heikin-Ashi bars or records canvas paint batches. */
export function renderCandleBars(host: CandlestickChartHost, marks: WarChartMark[], box: ChartBox, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { w, xs, main } = layout;
  const { py } = scale;
  const type = host.chartType;
  const line = renderLineMode(host, layout, scale, out);
  const avg = w.reduce((s, c) => s + c.v, 0) / (w.length || 1);
  const canvas = host.rendererUsed(w.length) === 'canvas';
  host.paintItems = [];
  host.paintSize = { width: box.width, height: box.height };
  const patterns = host.findPatterns ? host.detected(w) : [];
  marks.forEach((mark, i) => renderOneCandleBar(host, mark, i, w, type, line, avg, canvas, patterns, xs, py, out));
}

/** Renders last-price line, orders, alerts, markers, and drawings on the main pane. */
export function renderCandleAnnotations(host: CandlestickChartHost, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { w, axisW, x0, width, slot, xs, xAt, main } = layout;
  const { py, axisX, anchor, fmt, num } = scale;
  // Last price, orders, markers, alerts.
  const last = host.series.at(-1);
  if (host.lastPrice && last && w.includes(last))
    out.push(
      svg`<g part="last-price" aria-hidden="true"><path d="M${x0} ${py(last.c)}H${x0 + width}" style="stroke:${last.c >= last.o ? host.up : host.down};stroke-dasharray:4 3"></path>
        <rect x=${axisX - 2} y=${py(last.c) - 8} width=${axisW - 4} height="16" style="fill:${last.c >= last.o ? host.up : host.down}"></rect>
        <text x=${axisX} y=${py(last.c)} dominant-baseline="central" text-anchor=${anchor} style="fill:var(--war-color-surface);${num}">${host.formatValue(last.c)}</text></g>`,
    );
  for (const o of host.orders ?? [])
    out.push(
      svg`<g part="order"><path d="M${x0} ${py(o.price)}H${x0 + width}" style="stroke:${o.side === 'buy' ? host.up : host.down};stroke-width:1.5"></path>
        <text x=${x0 + 4} y=${py(o.price) - 4} style="fill:${o.side === 'buy' ? host.up : host.down}">${o.label ?? o.side} ${host.formatValue(o.price)}</text></g>`,
    );
  for (const a of host.alerts ?? [])
    if (a.source === 'price')
      out.push(
        svg`<path part="alert" aria-hidden="true" d="M${x0} ${py(a.level)}H${x0 + width}" style="stroke:var(--war-color-warning);stroke-dasharray:1 4;stroke-width:2"><title>Alert ${a.id}</title></path>`,
      );
  for (const m of host.markers ?? []) {
    const t = typeof m.time === 'number' ? m.time : Date.parse(m.time);
    const i = Math.round(host.indexOf(t)) - host.start;
    const c = w[i];
    if (!c) continue;
    const above = m.position !== 'below';
    out.push(
      svg`<g part="marker"><text x=${xs[i]!.x + xs[i]!.w / 2} y=${above ? py(c.h) - 12 : py(c.l) + 22} text-anchor="middle" style="font-size:0.75em;font-weight:600">${above ? '▼' : '▲'} ${m.text}</text></g>`,
    );
  }

  // Drawings.
  host.feature<typeof import('./features/drawings.js')>('drawings')?.render.call(
    host,
    out,
    x0,
    width,
    main,
    slot,
    py,
    xAt,
  );

}

/** Renders the OHLC legend bar and bottom range navigator. */
function renderCandleLegendAndNav(host: CandlestickChartHost, marks: WarChartMark[], box: ChartBox, layout: CandlePaneLayout, scale: CandlePriceScale, hover: { x: number; y: number } | undefined, out: SVGTemplateResult[]): void {
  const { w, x0, width, navH, main } = layout;
  const { fmt, num } = scale;
  if (host.ohlcLegend && w.length) {
    const key = host.active || marks[marks.length - 1]?.key;
    const c = w.find((x) => new Date(x.t).toISOString() === key) ?? w.at(-1)!;
    const prev = host.series[host.series.indexOf(c) - 1];
    const change = prev ? ((c.c - prev.c) / prev.c) * 100 : 0;
    if (host.legendTemplate)
      out.push(
        svg`<text part="ohlc" aria-hidden="true" x=${x0 + 6} y=${main.top + 14} style="font-size:0.8em;${num}">${host.legendTemplate({ open: c.o, high: c.h, low: c.l, close: c.c, volume: c.v, time: new Date(c.t).toISOString() }, change)}</text>`,
      );
    else
      out.push(
        svg`<text part="ohlc" aria-hidden="true" x=${x0 + 6} y=${main.top + 14} style="font-size:0.8em;${num}">
        <tspan style="font-weight:700"><tspan>${host.symbol}</tspan></tspan> O ${host.formatValue(c.o)} H ${host.formatValue(c.h)} L ${host.formatValue(c.l)} C ${host.formatValue(c.c)} <tspan style="fill:${change >= 0 ? host.up : host.down}">${change >= 0 ? '+' : ''}${change.toFixed(2)}%</tspan></text>`,
      );
  }

  if (host.navigator && host.series.length)
    out.push(
      host.renderFeature(
        'navigator',
        x0,
        width,
        navH,
        box,
      ) as SVGTemplateResult,
    );

}

/** Renders crosshair lines, OHLC legend, and bottom range navigator. */
export function renderCandleCrosshairAndNav(host: CandlestickChartHost, marks: WarChartMark[], box: ChartBox, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { w, x0, width, navH, slot, xs, main } = layout;
  const { py, axisX, anchor, fmt, num } = scale;
  // Crosshair, labels and OHLC legend.
  const hover = host.cursor ?? undefined;
  const sync =
    host.syncTime === null
      ? undefined
      : w.findIndex((c) => c.t >= host.syncTime!);
  if ((host.crosshair && hover) || (sync !== undefined && sync >= 0)) {
    const sx =
      hover && host.crosshair ? hover.x : xs[sync!]!.x + xs[sync!]!.w / 2;
    const i = Math.max(
      0,
      Math.min(
        w.length - 1,
        xs.findIndex((p) => sx < p.x + p.w) === -1
          ? w.length - 1
          : xs.findIndex((p) => sx < p.x + p.w),
      ),
    );
    out.push(
      svg`<g part="crosshair" aria-hidden="true" style="pointer-events:none">
        <path d="M${sx} ${main.top}V${host.panes.at(-1)!.top + host.panes.at(-1)!.height}" style="stroke:var(--war-color-on-surface);stroke-dasharray:3 3"></path>
        ${
          hover && host.crosshair
            ? svg`<path d="M${x0} ${hover.y}H${x0 + width}" style="stroke:var(--war-color-on-surface);stroke-dasharray:3 3"></path>
          <text x=${axisX} y=${hover.y} dominant-baseline="central" text-anchor=${anchor} style="font-weight:700;${num}">${hover.y >= main.top && hover.y <= main.top + main.height ? host.formatValue(Math.round((host.priceOf?.(hover.y) ?? 0) * 100) / 100) : ''}</text>`
            : ''
        }
        <text x=${sx} y=${box.height - navH - 8} text-anchor="middle" style="font-weight:700;paint-order:stroke;stroke:var(--war-color-surface);stroke-width:4px">${w[i] ? host.time(w[i].t, true) : ''}</text></g>`,
    );
  }
  renderCandleLegendAndNav(host, marks, box, layout, scale, hover, out);
}
