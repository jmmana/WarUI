/** Wheel and pinch zoom and drag panning of a zoomable hierarchy chart. */
import type { WarFeatureController } from '../../../base/features.js';
import { getHierarchyElementHost } from '../hierarchy-element-host.js';

type Point = { x: number; y: number };

/** Builds the pointer and wheel handlers of one chart. */
function createHandlers(chart: object) {
  const host = getHierarchyElementHost(chart);
  const pointers = new Map<number, Point>();
  const getSpread = (): number => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const release = (e: PointerEvent) => void pointers.delete(e.pointerId);
  return {
    pointerdown: (e: PointerEvent) =>
      void pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }),
    pointermove: (e: PointerEvent) => {
      const last = pointers.get(e.pointerId);
      if (!host.zoomable || !last) return;
      const distance = getSpread();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (distance) host.zoomBy(getSpread() / distance);
      else if (host.zoom > 1) {
        host.panX += e.clientX - last.x;
        host.panY += e.clientY - last.y;
      }
    },
    pointerup: release,
    pointercancel: release,
    wheel: (e: WheelEvent) => {
      if (!host.zoomable) return;
      e.preventDefault();
      host.zoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2);
    },
  };
}

/** Listens on the shadow root of a chart while it is connected. */
export function createController(chart: object): WarFeatureController {
  const handlers = Object.entries(createHandlers(chart)) as [string, EventListener][];
  const root = () => getHierarchyElementHost(chart).renderRoot;
  return {
    hostConnected() {
      for (const [type, run] of handlers)
        root().addEventListener(type, run, { passive: false });
    },
    hostDisconnected() {
      for (const [type, run] of handlers) root().removeEventListener(type, run);
    },
  };
}
