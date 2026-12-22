/** Pointer, wheel and key input of the zoomable plot. */
import { zoomViewport, type ZoomController } from './bar-chart-zoom.js';

/** Share of the plot under the pointer along the category axis. */
function computeShare(z: ZoomController, event: { clientX: number; clientY: number }, node: Element) {
  const box = node.getBoundingClientRect();
  const along = z.host.horizontalBars
    ? (event.clientY - box.top) / (box.height || 1)
    : (event.clientX - box.left) / (box.width || 1);
  const share = Number.isFinite(along)
    ? Math.max(0, Math.min(1, along))
    : 0.5;
  return z.flipped ? 1 - share : share;
}

/** Zooms on a wheel turn held with the modifier; otherwise hints at it. */
export function handleZoomWheel(z: ZoomController, event: WheelEvent): void {
  if (!z.enabled || z.host.zoom?.wheel === false) return;
  const modifier = z.host.zoom?.wheelModifier ?? 'ctrl';
  const held =
    modifier === 'none' ||
    (modifier === 'ctrl'
      ? event.ctrlKey || event.metaKey
      : modifier === 'alt'
        ? event.altKey
        : event.shiftKey);
  if (!held) {
    if (Date.now() - z.hinted > 5000) {
      z.hinted = Date.now();
      z.host.announce('zoomHint');
    }
    return;
  }
  event.preventDefault();
  const speed = z.host.zoom?.speed ?? 0.2;
  const anchor =
    z.host.zoom?.anchor === 'center'
      ? 0.5
      : computeShare(z, event, event.currentTarget as Element);
  z.by(event.deltaY > 0 ? 1 + speed : 1 - speed, anchor);
}

/** Remembers where a drag or a pinch starts. */
export function handleZoomPress(z: ZoomController, event: PointerEvent): void {
  if (!z.enabled) return;
  z.dragged = false;
  z.pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY,
  });
  const node = event.currentTarget as Element;
  const [a, b] = [...z.pointers.values()];
  z.from = {
    at: computeShare(z, event, node),
    view: z.view,
    gap: a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
  };
}

/** Pans, pinches or brushes with the pointers. */
export function applyZoomDrag(z: ZoomController, event: PointerEvent): void {
  if (!z.from || !z.pointers.has(event.pointerId)) return;
  const node = event.currentTarget as Element;
  z.pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY,
  });
  const { view, at, gap } = z.from;
  const span = view.end - view.start;
  const [a, b] = [...z.pointers.values()];
  if (a && b && gap) {
    const now = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    z.dragged = true;
    z.set(
      zoomViewport(
        view,
        gap / now,
        0.5,
        z.host.total,
        z.host.zoom ?? {},
      ),
    );
    return;
  }
  const share = computeShare(z, event, node);
  const box = node.getBoundingClientRect();
  const size = z.host.horizontalBars ? box.height : box.width;
  if (!z.dragged && Math.abs(share - at) * size < 4) return;
  z.dragged = true;
  node.setPointerCapture?.(event.pointerId);
  if (z.host.zoom?.drag === 'brush') {
    z.brush = [Math.min(at, share), Math.max(at, share)];
    z.host.requestUpdate();
  } else {
    const start = view.start - (share - at) * span;
    z.set({ start, end: start + span }, false);
  }
}

/** Ends a drag and applies the brushed window. */
export function handleZoomRelease(z: ZoomController, event: PointerEvent): void {
  z.pointers.delete(event.pointerId);
  if (z.brush && z.from) {
    const { view } = z.from;
    const span = view.end - view.start;
    const start = view.start + Math.floor(z.brush[0] * span);
    const end = view.start + Math.ceil(z.brush[1] * span);
    z.brush = undefined;
    if (end - start >= (z.host.zoom?.minSpan ?? 1))
      z.set({ start, end });
    z.host.requestUpdate();
  }
  z.from = undefined;
}

/** Zoom and pan keys of the focused plot. */
export function handleZoomKey(z: ZoomController, event: KeyboardEvent): void {
  if (!z.enabled) return;
  if (event.key === '+' || event.key === '=') z.by(0.8);
  else if (event.key === '-') z.by(1.25);
  else if (event.key === '0') z.reset();
  else if (event.key === 'PageDown')
    z.pan(z.view.end - z.view.start);
  else if (event.key === 'PageUp') z.pan(z.view.start - z.view.end);
  else if (event.key === 'Escape') z.cancel();
  else return;
  event.preventDefault();
}
