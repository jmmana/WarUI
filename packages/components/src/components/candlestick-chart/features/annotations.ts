/** Orders, price alerts, markers and comparison series of the candlestick chart. */
import { renderSvgTitle } from '../../../base/svg-title.js';
import { svg, type SVGTemplateResult } from 'lit';
import { defaultFields, readCandles, type WarCandlestickChartCandle } from '../candle-data.js';
import type { CandlePaneLayout, CandlePriceScale } from '../candlestick-draw-scale.js';
import type { CandlestickChartHost } from '../candlestick-host.js';

/** Each compared series, rebased to the first shown close. */
export function getComparedSeries(host: CandlestickChartHost, w: WarCandlestickChartCandle[], ref: number): { name: string; values: (number | null)[] }[] {
  return (host.compare ?? []).map((s) => {
    const cs = readCandles(s.data, { ...defaultFields, ...host.fields }, []);
    const first = cs.find((c) => c.t >= (w[0]?.t ?? 0)) ?? cs[0];
    return {
      name: s.name,
      values: w.map((c) => {
        const hit = [...cs].reverse().find((x) => x.t <= c.t);
        return hit && first ? (hit.c / first.c) * ref : null;
      }),
    };
  });
}

/** Draws the comparison lines on the price pane. */
export function renderComparedSeries(host: CandlestickChartHost, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { xs } = layout;
  const { compared, py } = scale;
  compared.forEach((c, k) => {
    const pts = c.values.flatMap((p, i) =>
      p === null ? [] : [`${xs[i]!.x + xs[i]!.w / 2} ${py(p)}`],
    );
    if (pts.length > 1)
      out.push(
        svg`<path part="compare" d="M${pts.join('L')}" style="fill:none;stroke:${host.line(k + 3)};stroke-dasharray:5 3;stroke-width:1.5">${renderSvgTitle(c.name)}</path>`,
      );
  });
}

/** Draws orders, price alerts and markers on the price pane. */
export function renderAnnotations(host: CandlestickChartHost, layout: CandlePaneLayout, scale: CandlePriceScale, out: SVGTemplateResult[]): void {
  const { w, x0, width, xs } = layout;
  const { py } = scale;
  for (const o of host.orders ?? [])
    out.push(
      svg`<g part="order"><path d="M${x0} ${py(o.price)}H${x0 + width}" style="stroke:${o.side === 'buy' ? host.up : host.down};stroke-width:1.5"></path>
        <text x=${x0 + 4} y=${py(o.price) - 4} style="fill:${o.side === 'buy' ? host.up : host.down}">${o.label ?? o.side} ${host.formatValue(o.price)}</text></g>`,
    );
  for (const a of host.alerts ?? [])
    if (a.source === 'price')
      out.push(
        svg`<path part="alert" aria-hidden="true" d="M${x0} ${py(a.level)}H${x0 + width}" style="stroke:var(--war-color-warning);stroke-dasharray:1 4;stroke-width:2">${renderSvgTitle(`Alert ${a.id}`)}</path>`,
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
}
