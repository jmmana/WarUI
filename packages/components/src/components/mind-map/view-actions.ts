/** Fit, zoom, pan and focus: moving the view after its first paint. */
import { computeClamp, type MapCanvas } from './canvas.js';
import type { MindMapBase } from './mind-map-base.js';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 2.5;
const MARGIN = 16;

/** Shows the whole map. */
export function updateFit(canvas: MapCanvas): void {
  const view = canvas.getViewSize();
  if (!canvas.placement || !view.width) return;
  const { width, height } = canvas.placement;
  canvas.zoom = computeClamp(
    Math.min(view.width / width, view.height / height),
    MIN_ZOOM,
    1,
  );
  canvas.x = (view.width - width * canvas.zoom) / 2;
  canvas.y = (view.height - height * canvas.zoom) / 2;
  canvas.isMoved = false;
  canvas.transform();
}

/** Zooms around a point of the viewport, its centre when omitted. */
export function updateZoom(
  canvas: MapCanvas,
  factor: number,
  at?: { x: number; y: number },
): void {
  const view = canvas.getViewSize();
  const point = at ?? { x: view.width / 2, y: view.height / 2 };
  const zoom = computeClamp(canvas.zoom * factor, MIN_ZOOM, MAX_ZOOM);
  const ratio = zoom / canvas.zoom;
  canvas.x = point.x - (point.x - canvas.x) * ratio;
  canvas.y = point.y - (point.y - canvas.y) * ratio;
  canvas.zoom = zoom;
  canvas.isMoved = true;
  canvas.transform();
}

/** Moves the view. */
export function updatePan(canvas: MapCanvas, dx: number, dy: number): void {
  canvas.x += dx;
  canvas.y += dy;
  canvas.isMoved = true;
  canvas.transform();
}

/** Pans as little as needed to show a topic. */
export function updateReveal(
  canvas: MapCanvas,
  id: string,
  covered = { left: 0, right: 0, bottom: 0 },
): void {
  const box = canvas.placement?.boxes.get(id);
  const view = canvas.getViewSize();
  if (!box || !view.width) return;
  const shift = (start: number, length: number, room: number): number => {
    const size = length * canvas.zoom;
    if (start < MARGIN || size > room - 2 * MARGIN) return MARGIN - start;
    return Math.min(0, room - MARGIN - start - size);
  };
  canvas.x += shift(
    canvas.x + box.x * canvas.zoom - covered.left,
    box.width,
    view.width - covered.left - covered.right,
  );
  canvas.y += shift(
    canvas.y + box.y * canvas.zoom,
    box.height,
    view.height - covered.bottom,
  );
  canvas.transform();
}

/** Moves the focus to a topic and shows it. */
export function focusItem(host: MindMapBase, id: string): void {
  const items =
    host.renderRoot.querySelectorAll<HTMLElement>('[role="treeitem"]');
  [...items]
    .find((item) => item.dataset.id === id)
    ?.focus({ preventScroll: true });
  host.canvas.anchor = id;
  updateReveal(host.canvas, id);
}
