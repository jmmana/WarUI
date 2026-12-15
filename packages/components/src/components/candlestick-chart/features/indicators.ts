/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { svg, type SVGTemplateResult } from 'lit';
import type {
  WarCandlestickChartIndicator,
  WarCandlestickChartIndicatorResult as Result,
} from '../candle-indicators.js';

type Host = Record<string, any>;
type Slice = (v: (number | null)[]) => (number | null)[];
type Xs = { x: number; w: number }[];

export interface PriceContext {
  out: SVGTemplateResult[];
  slice: Slice;
  xs: Xs;
  py: (p: number) => number;
  lo: number;
  hi: number;
  left: boolean;
  x0: number;
  width: number;
  main: { height: number };
}

export interface OwnContext {
  out: SVGTemplateResult[];
  own: WarCandlestickChartIndicator[];
  slice: Slice;
  xs: Xs;
  x0: number;
  width: number;
  axisX: number;
  anchor: string;
}

/** Draws the cloud, lines and volume profile of the indicators on the price pane. */
export function price(host: Host, c: PriceContext): void {
  const { out, slice, xs, py, lo, hi, left, x0, width, main } = c;
  const indicators: WarCandlestickChartIndicator[] = host.indicators;
  indicators.forEach((ind, n) => {
    const r: Result = host.indicator(ind);
    if (r.pane !== 'price') return;
    if (r.cloud) {
      const a = slice(r.cloud.a);
      const b = slice(r.cloud.b);
      const idx = a.flatMap((v, i) =>
        v !== null && b[i] !== null ? [i] : [],
      );
      if (idx.length > 1)
        out.push(
          svg`<path aria-hidden="true" d="M${idx.map((i) => `${xs[i]!.x + xs[i]!.w / 2} ${py(a[i]!)}`).join('L')}L${[
            ...idx,
          ]
            .reverse()
            .map((i) => `${xs[i]!.x + xs[i]!.w / 2} ${py(b[i]!)}`)
            .join(
              'L',
            )}Z" style="fill:${host.line(n)};opacity:0.12;stroke:none"></path>`,
        );
    }
    r.lines.forEach((l, k) => {
      const v = slice(l.values);
      const pts = v.flatMap((p, i) =>
        p === null ? [] : [`${xs[i]!.x + xs[i]!.w / 2} ${py(p)}`],
      );
      if (pts.length > 1)
        out.push(
          svg`<path part="indicator" data-indicator=${ind.id ?? ''} d="M${pts.join('L')}" style="fill:none;stroke:${ind.color ?? host.line(l.color ?? n + k)};stroke-width:1.5"><title>${l.name}</title></path>`,
        );
    });
    if (r.profile) {
      const m = Math.max(...r.profile.map((p) => p.volume), 1);
      const step = (hi - lo) / r.profile.length || 1;
      r.profile.forEach((p) => {
        const yy = py(p.price);
        out.push(
          svg`<rect part="profile" aria-hidden="true" x=${left ? x0 : x0 + width - (p.volume / m) * width * 0.25} y=${yy - 3} width=${(p.volume / m) * width * 0.25} height=${Math.max(2, (main.height / r.profile!.length) * 0.8 + step * 0)} style="fill:var(--war-color-secondary);opacity:0.4"></rect>`,
        );
      });
    }
  });
}

/** Draws the indicators that have a pane of their own. */
export function ownPanes(host: Host, c: OwnContext): void {
  const { out, own, slice, xs, x0, width, axisX, anchor } = c;
  own.forEach((ind, n) => {
    const pane = (host.panes as { id: string; top: number; height: number }[]).find((p) => p.id === ind.id)!;
    const r: Result = host.indicator(ind);
    const all = r.lines
      .flatMap((l) => slice(l.values))
      .filter((v): v is number => v !== null);
    const [a, b] = r.range ?? [Math.min(...all, 0), Math.max(...all, 1)];
    const yy = (v: number) =>
      pane.top + (1 - (v - a) / (b - a || 1)) * pane.height;
    for (const g of r.guides ?? [])
      out.push(
        svg`<path aria-hidden="true" d="M${x0} ${yy(g)}H${x0 + width}" style="stroke:var(--war-color-border);stroke-dasharray:3 3"></path>`,
      );
    r.lines.forEach((l, k) => {
      const v = slice(l.values);
      if (l.style === 'bars')
        v.forEach((p, i) => {
          if (p === null) return;
          out.push(
            svg`<rect aria-hidden="true" x=${xs[i]!.x + 1} y=${Math.min(yy(0), yy(p))} width=${Math.max(1, xs[i]!.w - 2)} height=${Math.abs(yy(p) - yy(0))} style="fill:${p >= 0 ? host.up : host.down};opacity:0.7"></rect>`,
          );
        });
      else {
        const pts = v.flatMap((p, i) =>
          p === null ? [] : [`${xs[i]!.x + xs[i]!.w / 2} ${yy(p)}`],
        );
        if (pts.length > 1)
          out.push(
            svg`<path part="indicator" d="M${pts.join('L')}" style="fill:none;stroke:${ind.color ?? host.line(l.color ?? n + k)};stroke-width:1.5"><title>${l.name}</title></path>`,
          );
      }
    });
    out.push(
      svg`<text part="axis" x=${x0 + 4} y=${pane.top + 10} style="font-weight:600">${ind.label ?? `${host.indicatorName(ind.type)}${ind.period ? ` ${ind.period}` : ''}`}</text>
        <text part="axis" x=${axisX} y=${pane.top + 8} text-anchor=${anchor}>${host.formatValue(Math.round(b))}</text>
        <text part="axis" x=${axisX} y=${pane.top + pane.height - 2} text-anchor=${anchor}>${host.formatValue(Math.round(a))}</text>`,
    );
  });
}
