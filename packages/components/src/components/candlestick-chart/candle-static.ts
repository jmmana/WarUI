/**
 * Server-side output. Pure functions with no DOM, so they run in Node, Deno,
 * a worker or a build step. The element upgrades the markup in the browser.
 */
import { defaultFields, readCandles } from './candle-data.js';

export interface WarCandlestickChartStaticOptions {
  width?: number;
  height?: number;
  up?: string;
  down?: string;
  label?: string;
}

const esc = (v: string) => v.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** A standalone SVG of the candles: what a server sends before any script runs. */
export function renderCandlestickSvg(
  records: unknown[],
  options: WarCandlestickChartStaticOptions = {},
): string {
  const {
    width = 640,
    height = 320,
    up = 'var(--war-color-success)',
    down = 'var(--war-color-danger)',
  } = options;
  const candles = readCandles(records, defaultFields, []);
  const label = esc(options.label ?? 'Candlestick chart');
  if (!candles.length)
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}"></svg>`;
  const lo = Math.min(...candles.map((c) => c.l));
  const hi = Math.max(...candles.map((c) => c.h));
  const y = (p: number) => 4 + (1 - (p - lo) / (hi - lo || 1)) * (height - 8);
  const slot = width / candles.length;
  const body = Math.max(1, slot * 0.7);
  const parts = candles.map((c, i) => {
    const cx = (i + 0.5) * slot;
    const color = c.c >= c.o ? up : down;
    const top = y(Math.max(c.o, c.c));
    const h = Math.max(1, y(Math.min(c.o, c.c)) - top);
    return `<path d="M${cx.toFixed(1)} ${y(c.h).toFixed(1)}V${y(c.l).toFixed(1)}" style="stroke:${color}" fill="none"/><rect x="${(cx - body / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${body.toFixed(1)}" height="${h.toFixed(1)}" style="fill:${color}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${parts.join('')}</svg>`;
}

/**
 * The element with its data inside a JSON script and the static drawing in the
 * `static` slot. The browser shows the drawing until the element is defined.
 */
export function renderCandlestickMarkup(
  records: unknown[],
  options: WarCandlestickChartStaticOptions & { attributes?: string } = {},
): string {
  const json = JSON.stringify(records).replaceAll('<', '\\u003c');
  return `<war-candlestick-chart static-fallback label="${esc(options.label ?? 'Candlestick chart')}"${options.attributes ? ` ${options.attributes}` : ''}><script type="application/json" data-war-candles>${json}</script><div slot="static">${renderCandlestickSvg(records, options)}</div></war-candlestick-chart>`;
}
