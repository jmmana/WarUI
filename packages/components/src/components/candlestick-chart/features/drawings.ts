/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return */
// Chart drawings (trend lines, zones, notes, Fibonacci, measure). Moved verbatim from the core.
import { svg, type SVGTemplateResult } from 'lit';
import type { WarCandlestickChartDrawing } from '../war-candlestick-chart.js';

type H = any;

const need: Record<string, number> = {
  trend: 2,
  fib: 2,
  zone: 2,
  measure: 2,
  hline: 1,
  vline: 1,
  note: 1,
};

export function placePoint(this: H, time: number, price: number): void {
  if (this.tool === 'none') return;
  let p = price;
  const near = this.series[Math.round(this.indexOf(time))];
  if (this.magnet && near) {
    const spots = [near.o, near.h, near.l, near.c];
    p = spots.reduce((a, b) =>
      Math.abs(b - price) < Math.abs(a - price) ? b : a,
    );
  }
  const points = [...this.pending, { time, price: p }];
  if (points.length < need[this.tool]!) {
    this.pending = points;
    return;
  }
  const drawing: WarCandlestickChartDrawing = {
    id: `d${++this.ids}`,
    type: this.tool,
    points,
    ...(this.tool === 'note' ? { text: 'Note' } : {}),
  };
  this.pending = [];
  this.drawings = [...this.drawings, drawing];
  this.emit('drawing-add', drawing);
}

export function updateDrawing(this: H, id: string, patch: Partial<WarCandlestickChartDrawing>): void {
  this.drawings = this.drawings.map((d: any) =>
    d.id === id && (!d.locked || 'locked' in patch) ? { ...d, ...patch } : d,
  );
  this.emit('drawing-change', { id, ...patch });
}

export function removeDrawing(this: H, id: string): void {
  if (this.drawings.find((d: any) => d.id === id)?.locked) return;
  this.drawings = this.drawings.filter((d: any) => d.id !== id);
  if (this.picked === id) this.picked = '';
  this.emit('drawing-change', { id, removed: true });
}

export function getDrawings(this: H, ): WarCandlestickChartDrawing[] {
  return this.drawings.map((d: any) => ({ ...d, points: [...d.points] }));
}

/** Draws the drawings and the pending points into `out`. */
/** Renders the SVG body for one chart drawing tool shape. */
function renderDrawingShape(host: H, d: WarCandlestickChartDrawing, a: { x: number; y: number; price: number; time: number }, b: { x: number; y: number; price: number; time: number } | undefined, stroke: string, x0: number, width: number, main: { top: number; height: number }, py: (p: number) => number): SVGTemplateResult | undefined {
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
    return body;
}

export function render(
  this: H,
  out: SVGTemplateResult[],
  x0: number,
  width: number,
  main: { top: number; height: number },
  slot: number,
  py: (price: number) => number,
  xAt: (index: number) => number,
): void {
  // Drawings.
  const drawn: SVGTemplateResult[] = [];
  for (const d of this.drawings) {
    if (d.hidden) continue;
    const pts = d.points.map((p: any) => ({
      x: xAt(this.indexOf(p.time)) + slot / 2,
      y: py(p.price),
      price: p.price,
      time: p.time,
    }));
    const a = pts[0]!;
    const b = pts[1];
    const picked = this.picked === d.id;
    const stroke = `stroke:${picked ? 'var(--war-color-primary)' : 'var(--war-color-on-surface)'};stroke-width:${picked ? 3 : 1.5};fill:none`;
    const body = renderDrawingShape(this, d, a, b, stroke, x0, width, main, py);
    if (body)
      drawn.push(
        svg`<g part="drawing" data-drawing=${d.id} data-type=${d.type} style="cursor:pointer" @click=${(
          e: Event,
        ) => {
          if (this.tool !== 'none') return;
          e.stopPropagation();
          this.picked = this.picked === d.id ? '' : d.id;
        }}>${body}</g>`,
      );
  }
  out.push(
    svg`<clipPath id="${this.uid}-plot"><rect x=${x0} y=${main.top} width=${Math.max(0, width)} height=${Math.max(0, main.height)}></rect></clipPath><g clip-path="url(#${this.uid}-plot)">${drawn}</g>`,
  );
  for (const [i, p] of this.pending.entries())
    out.push(
      svg`<circle aria-hidden="true" cx=${xAt(this.indexOf(p.time)) + slot / 2} cy=${py(p.price)} r="4" style="fill:var(--war-color-primary)" data-pending=${i}></circle>`,
    );
}
