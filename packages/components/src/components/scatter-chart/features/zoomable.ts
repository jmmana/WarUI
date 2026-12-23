/* Pointer and wheel gestures of a `zoomable`, brushable or editable scatter chart. */
import { scale } from '../scatter-math.js';
import type { ScatterChartHost } from '../scatter-host.js';

/** Starts a pan, brush or point drag. */
export function handleDown(host: ScatterChartHost, event: PointerEvent) {
  const target = event.target as Element;
  if (!target.closest?.('svg')) return;
  const key = target.closest<SVGElement>('.mark')?.dataset['key'];
  if (!(host.zoomable || host.brush || (host.editablePoints && key))) return;
  host.gesture = {
    start: host.at(event),
    key,
    view: { x: host.frameBox.xDomain, y: host.frameBox.yDomain },
    dragged: false,
  };
}

/** Follows the pointer: crosshair, brush band or pan. */
export function handleMove(host: ScatterChartHost, event: PointerEvent) {
  if (!(event.target as Element).closest?.('svg')) return;
  const here = host.at(event);
  if (host.crosshair) host.cursor = here;
  const g = host.gesture;
  if (!g || !(event.buttons & 1)) return;
  const [x0, y0] = g.start;
  if (Math.hypot(here[0] - x0, here[1] - y0) > 4) g.dragged = true;
  if (!g.dragged) return;
  const f = host.frameBox;
  if (host.editablePoints && g.key) return;
  if (host.brush === 'box')
    host.band = [g.start, [here[0], y0], here, [x0, here[1]]];
  else if (host.brush === 'lasso')
    host.band = [...(host.band ?? [g.start]), here];
  else if (host.zoomable && g.view) {
    const from = scale(host.xType, g.view.x!, [f.left, f.right]);
    const up = scale(host.yType, g.view.y!, [f.bottom, f.top]);
    const dx = here[0] - x0;
    const dy = here[1] - y0;
    host.setView({
      x: [from.from(f.left - dx), from.from(f.right - dx)],
      y: [up.from(f.bottom - dy), up.from(f.top - dy)],
    });
  }
}

/** Ends the drag: moves the point or selects the brushed ones. */
export function handleRelease(host: ScatterChartHost, event: PointerEvent) {
  const g = host.gesture;
  if (!g?.dragged) return;
  if (host.editablePoints && g.key) {
    const [x, y] = host.at(event);
    const round = (v: number) => Math.round(v * 10) / 10;
    host.movePoint(
      g.key,
      round(host.frameBox.x.from(x)),
      round(host.frameBox.y.from(y)),
    );
  } else if (host.band) host.selectWithin(host.band, event.shiftKey);
  host.band = null;
}

/** Stops the click that ends a drag. */
export function handleSwallow(host: ScatterChartHost, event: Event) {
  // The click that ends a drag must not also select the point under it.
  if (host.gesture?.dragged) event.stopPropagation();
  host.gesture = null;
}

/** Zooms around the pointer. */
export function handleWheel(host: ScatterChartHost, event: WheelEvent) {
  if (!host.zoomable || !(event.target as Element).closest?.('svg')) return;
  event.preventDefault();
  host.zoom(event.deltaY < 0 ? 1.2 : 1 / 1.2, host.at(event));
}
