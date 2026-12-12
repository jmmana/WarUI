/** Candle painting on a canvas, for windows with too many candles for SVG. */

export interface CandlePaintItem {
  /** Centre of the candle. */
  cx: number;
  /** Pixel rows of the high, the low, the top and bottom of the body. */
  high: number;
  low: number;
  top: number;
  bottom: number;
  /** Body width and slot width. */
  body: number;
  slot: number;
  color: string;
  hollow: boolean;
  alpha: number;
  /** `ohlc` and `hlc` draw ticks instead of a body. */
  kind: 'candle' | 'ohlc' | 'hlc';
  open: number;
  close: number;
}

/** The part of a 2D context the painter uses. */
export interface CandleContext {
  clearRect(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  stroke(): void;
  setTransform(
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
  ): void;
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  lineWidth: number;
  globalAlpha: number;
}

/** Paints every item. Sub-pixel positions are snapped so wicks stay crisp. */
export function paintCandles(
  ctx: CandleContext,
  items: CandlePaintItem[],
  size: { width: number; height: number; ratio: number },
  options: {
    wick: number;
    resolve?: (color: string) => string;
    surface?: string;
  },
): void {
  const resolve = options.resolve ?? ((c: string) => c);
  ctx.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
  ctx.clearRect(0, 0, size.width, size.height);
  for (const item of items) {
    const color = resolve(item.color);
    const x = Math.round(item.cx) + 0.5;
    ctx.globalAlpha = item.alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = options.wick;
    ctx.beginPath();
    ctx.moveTo(x, item.high);
    ctx.lineTo(x, item.low);
    if (item.kind !== 'candle') {
      const tick = item.slot * 0.35;
      if (item.kind === 'ohlc') {
        ctx.moveTo(x - tick, item.open);
        ctx.lineTo(x, item.open);
      }
      ctx.moveTo(x, item.close);
      ctx.lineTo(x + tick, item.close);
      ctx.stroke();
      continue;
    }
    ctx.stroke();
    const height = Math.max(1, item.bottom - item.top);
    const left = Math.round(item.cx - item.body / 2);
    const width = Math.max(1, Math.round(item.body));
    if (item.hollow) {
      ctx.fillStyle = options.surface ?? 'Canvas';
      ctx.fillRect(left, item.top, width, height);
      ctx.strokeRect(left + 0.5, item.top + 0.5, width - 1, height - 1);
    } else ctx.fillRect(left, item.top, width, height);
  }
  ctx.globalAlpha = 1;
}
