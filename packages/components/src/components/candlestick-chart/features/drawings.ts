/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { svg, type SVGTemplateResult } from 'lit';
import type { WarCandlestickChartDrawing } from '../war-candlestick-chart.js';

type Host = Record<string, any>;

/** Draws the chart drawings: lines, notes, zones, fibonacci levels and measures. */
export function render(
  host: Host,
  xAt: (i: number) => number,
  py: (p: number) => number,
  slot: number,
  x0: number,
  width: number,
  main: { top: number; height: number },
): SVGTemplateResult[] {
  const drawn: SVGTemplateResult[] = [];
  const drawings: WarCandlestickChartDrawing[] = host.drawings;
  for (const d of drawings) {
    if (d.hidden) continue;
    const pts = d.points.map((p) => ({
      x: xAt(host.indexOf(p.time)) + slot / 2,
      y: py(p.price),
      price: p.price,
      time: p.time,
    }));
    const a = pts[0]!;
    const b = pts[1];
    const picked = host.picked === d.id;
    const stroke = `stroke:${picked ? 'var(--war-color-primary)' : 'var(--war-color-on-surface)'};stroke-width:${picked ? 3 : 1.5};fill:none`;
    let body: SVGTemplateResult | undefined;
    if (d.type === 'hline')
      body = svg`<path d="M${x0} ${a.y}H${x0 + width}" style=${stroke}></path><text x=${x0 + 4} y=${a.y - 3}>${host.formatValue(a.price)}</text>`;
    else if (d.type === 'vline')
      body = svg`<path d="M${a.x} ${main.top}V${main.top + main.height}" style=${stroke}></path>`;
    else if (d.type === 'note')
      body = svg`<circle cx=${a.x} cy=${a.y} r="4" style="fill:var(--war-color-warning);stroke:var(--war-color-on-surface)"></circle><text x=${a.x + 8} y=${a.y - 6}>${d.text ?? ''}</text>`;
    else if (b && d.type === 'trend')
      body = svg`<path d="M${a.x} ${a.y}L${b.x} ${b.y}" style=${stroke}></path>`;
    else if (b && d.type === 'zone')
      body = svg`<rect x=${Math.min(a.x, b.x)} y=${Math.min(a.y, b.y)} width=${Math.abs(b.x - a.x)} height=${Math.abs(b.y - a.y)} style="fill:var(--war-color-info);opacity:0.2;stroke:var(--war-color-info)"></rect>`;
    else if (b && d.type === 'fib')
      body = svg`${[0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].map((lv) => {
        const price = a.price + (b.price - a.price) * lv;
        return svg`<path d="M${Math.min(a.x, b.x)} ${py(price)}H${x0 + width}" style="stroke:var(--war-color-secondary);stroke-dasharray:3 3"></path>
          <text x=${x0 + width - 4} y=${py(price) - 2} text-anchor="end">${lv} · ${host.formatValue(Math.round(price * 100) / 100)}</text>`;
      })}`;
    else if (b && d.type === 'measure') {
      const diff = b.price - a.price;
      const bars = Math.round(host.indexOf(b.time) - host.indexOf(a.time));
      body = svg`<path d="M${a.x} ${a.y}L${b.x} ${b.y}" style=${stroke}></path>
        <text part="measure" x=${(a.x + b.x) / 2} y=${(a.y + b.y) / 2 - 6} text-anchor="middle" style="font-weight:600">${diff >= 0 ? '+' : ''}${host.formatValue(Math.round(diff * 100) / 100)} (${((diff / a.price) * 100).toFixed(2)}%) · ${bars} bars</text>`;
    }
    if (body)
      drawn.push(
        svg`<g part="drawing" data-drawing=${d.id} data-type=${d.type} style="cursor:pointer" @click=${(
          e: Event,
        ) => {
          if (host.tool !== 'none') return;
          e.stopPropagation();
          host.picked = host.picked === d.id ? '' : d.id;
        }}>${body}</g>`,
      );
  }
  return drawn;
}
