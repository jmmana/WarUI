import { groups } from './candlestick-groups.js';
import { svg } from 'lit';
import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';

/** Executes cursorPrice for WarCandlestickChart. */
export function cursorPrice(host: CandlestickChartHost): number | undefined {
  const pane = host.panes[0];
  if (!host.cursor || !pane || !host.priceOf) return undefined;
  return host.priceOf(host.cursor.y);
}

/** Executes local2 for WarCandlestickChart. */
export function local2(host: CandlestickChartHost, event: MouseEvent): { x: number; y: number } {
  const box = (event.currentTarget as Element)
    .closest('svg')!
    .getBoundingClientRect();
  return { x: event.clientX - box.x, y: event.clientY - box.y };
}

/** Executes moved for WarCandlestickChart. */
export function moved(host: CandlestickChartHost, event: PointerEvent): void {
  const p = host.local2(event);
  if (host.crosshair) host.cursor = p;
  if (host.pointers.has(event.pointerId)) {
    const before = [...host.pointers.values()];
    host.pointers.set(event.pointerId, p.x);
    if (host.pointers.size === 2 && host.zoomable) {
      const now = [...host.pointers.values()];
      const ratio =
        Math.abs(before[0]! - before[1]!) /
        (Math.abs(now[0]! - now[1]!) || 1);
      if (Number.isFinite(ratio) && ratio !== 1) host.zoomBy(ratio);
    } else if (host.dragFrom && host.tool === 'none') {
      host.panBy(
        Math.round((p.x - host.dragFrom.x) / host.geometry.slot) -
          (host.offset - host.dragFrom.offset) * -1 -
          0,
      );
    }
  }
  if (host.syncGroup && host.window.length) {
    const i = Math.round((p.x - host.geometry.x0) / host.geometry.slot - 0.5);
    const c = host.window[Math.max(0, Math.min(host.window.length - 1, i))];
    for (const other of groups.get(host.syncGroup) ?? [])
      if (other !== host) other.syncTime = c?.t ?? null;
  }
}

/** Executes wheel for WarCandlestickChart. */
export function wheel(host: CandlestickChartHost, event: WheelEvent): void {
  if (!host.zoomable) return;
  event.preventDefault();
  if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
    host.panBy(Math.sign(event.deltaX || event.deltaY) * -3);
  else host.zoomBy(event.deltaY > 0 ? 1.15 : 1 / 1.15);
}

/** Executes keys for WarCandlestickChart. */
export function keys(host: CandlestickChartHost, event: KeyboardEvent): void {
  const key = (event.target as SVGElement).closest<SVGElement>('.mark')
    ?.dataset['key'];
  const candle = key
    ? host.window.find((c) => new Date(c.t).toISOString() === key)
    : undefined;
  if (host.tool !== 'none' && host.toolKeys && candle) {
    const price = {
      Enter: candle.c,
      o: candle.o,
      h: candle.h,
      l: candle.l,
      c: candle.c,
    }[event.key as 'Enter'];
    if (price !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      return void host.placePoint(candle.t, price);
    }
  }
  if (event.key === '+' || event.key === '=') host.zoomBy(1 / 1.25);
  else if (event.key === '-') host.zoomBy(1.25);
  else if (event.key === 'PageUp') host.panBy(10);
  else if (event.key === 'PageDown') host.panBy(-10);
  else if (event.key === 'l' && host.tool === 'none') host.scrollToLatest();
  else if (
    (event.key === 'Delete' || event.key === 'Backspace') &&
    host.picked
  )
    void host.removeDrawing(host.picked);
  else return;
  event.preventDefault();
  event.stopPropagation();
}
