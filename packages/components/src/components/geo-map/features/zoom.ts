/* Zoom and pan by wheel, drag, pinch and double click. */
import { applyZoom, setMapView } from '../geo-map-actions.js';
import type { GeoMapHost } from '../geo-map-host.js';

const pointers = new WeakMap<object, Map<number, [number, number]>>();

/** The fingers and buttons held on one map. */
function getPointers(host: GeoMapHost): Map<number, [number, number]> {
  let held = pointers.get(host);
  if (!held) pointers.set(host, (held = new Map<number, [number, number]>()));
  return held;
}

/** A pointer position in drawing pixels. */
function getDrawingPoint(
  host: GeoMapHost,
  svg: Element,
  event: MouseEvent,
): [number, number] {
  const box = svg.getBoundingClientRect();
  const ratio = box.width ? host.getSize().width / box.width : 1;
  return [
    (event.clientX - box.left) * ratio,
    (event.clientY - box.top) * ratio,
  ];
}

/** Starts a drag or a pinch. */
function handlePointerDown(
  host: GeoMapHost,
  event: PointerEvent,
  svg: Element,
): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const held = getPointers(host);
  if (!held.size) host.isDragged = false;
  held.set(event.pointerId, getDrawingPoint(host, svg, event));
}

/** Zooms by the change of distance between two fingers, and follows them. */
function applyPinch(
  host: GeoMapHost,
  before: [number, number][],
  after: [number, number][],
): void {
  const [a, b] = before as [[number, number], [number, number]];
  const [c, d] = after as [[number, number], [number, number]];
  const from = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const to = Math.hypot(c[0] - d[0], c[1] - d[1]);
  applyZoom(host, from ? to / from : 1, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
  const { view } = host;
  setMapView(host, {
    k: view.k,
    x: view.x + (c[0] + d[0] - a[0] - b[0]) / 2,
    y: view.y + (c[1] + d[1] - a[1] - b[1]) / 2,
  });
}

/** Pans, pinches or, with nothing held, hovers. */
function handlePointerMove(
  host: GeoMapHost,
  event: PointerEvent,
  svg: Element,
): void {
  const held = getPointers(host);
  const last = held.get(event.pointerId);
  if (event.pointerType === 'mouse' && !event.buttons) held.clear();
  if (!last || !held.size) return;
  const next = getDrawingPoint(host, svg, event);
  const dx = next[0] - last[0];
  const dy = next[1] - last[1];
  // A few pixels of tremor still count as a click.
  if (!host.isDragged && Math.hypot(dx, dy) < 4 && held.size < 2) return;
  if (!host.isDragged) svg.setPointerCapture?.(event.pointerId);
  host.isDragged = true;
  const before = [...held.values()].slice(0, 2);
  held.set(event.pointerId, next);
  if (held.size > 1) return applyPinch(host, before, [...held.values()]);
  const { view } = host;
  if (view.k > 1)
    setMapView(host, { k: view.k, x: view.x + dx, y: view.y + dy });
}

/** Releases a finger or button. */
function handlePointerUp(host: GeoMapHost, event: PointerEvent): void {
  getPointers(host).delete(event.pointerId);
}

/** Zooms with the wheel; at the limit the page scrolls as usual. */
function handleWheel(host: GeoMapHost, event: WheelEvent, svg: Element): void {
  if (host.noWheelZoom || host.noZoom) return;
  const [x, y] = getDrawingPoint(host, svg, event);
  const step = event.deltaMode ? event.deltaY * 20 : event.deltaY;
  if (applyZoom(host, Math.exp(-step * 0.002), x, y)) event.preventDefault();
}

/** Zooms in on a double click, unless a click already does something. */
function handleDoubleClick(
  host: GeoMapHost,
  event: MouseEvent,
  svg: Element,
): void {
  if (host.drill || host.selectionMode !== 'none') return;
  const [x, y] = getDrawingPoint(host, svg, event);
  applyZoom(host, 2, x, y);
}

/** Runs `run` for events on the drawing, heard on the host or inside it. */
function createListener<E extends Event>(
  host: GeoMapHost,
  run: (host: GeoMapHost, event: E, svg: Element) => void,
) {
  return (event: Event) => {
    // On the host `event.target` is the host itself: take the node the shadow
    // root would have seen.
    const target = event
      .composedPath()
      .find((node) => (node as Node).getRootNode?.() === host.renderRoot);
    const svg = (target as Element | undefined)?.closest('svg[part="svg"]');
    if (svg) run(host, event as E, svg);
  };
}

/**
 * Listens on the shadow root, which outlives every render of the drawing. The
 * wheel is heard on the host: Chromium ignores a wheel listener on a shadow root.
 */
export function createController(host: GeoMapHost): object {
  const root = host.renderRoot;
  root.addEventListener('pointerdown', createListener(host, handlePointerDown));
  root.addEventListener('pointermove', createListener(host, handlePointerMove));
  root.addEventListener('pointerup', createListener(host, handlePointerUp));
  root.addEventListener('pointercancel', createListener(host, handlePointerUp));
  host.addEventListener('wheel', createListener(host, handleWheel), {
    passive: false,
  });
  root.addEventListener('dblclick', createListener(host, handleDoubleClick));
  return {};
}
