/** Pan by dragging the background, zoom with the wheel or two fingers. */
import type { MindMapBase } from './mind-map-base.js';
import { panView, zoomView } from './view-actions.js';

interface Point {
  x: number;
  y: number;
}

/** A position inside an element. */
const locate = (
  element: Element,
  event: { clientX: number; clientY: number },
): Point => {
  const rect = element.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
};

export class PointerView {
  readonly #points = new Map<number, Point>();

  constructor(private readonly host: MindMapBase) {}

  /** Follows one finger (pan) or two (pinch) until they are lifted. */
  start(view: HTMLElement, event: PointerEvent): void {
    if (event.button !== 0 && event.button !== 1) return;
    this.#points.set(event.pointerId, locate(view, event));
    if (this.#points.size > 1) return;
    // A release that happened while the code was loading ends the pan at once.
    const move = (e: PointerEvent) =>
      e.buttons ? this.#move(view, e) : stop(e);
    const stop = (e: PointerEvent) => {
      this.#points.delete(e.pointerId);
      if (this.#points.size) return;
      view.classList.remove('panning');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    view.classList.add('panning');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }

  #move(view: HTMLElement, event: PointerEvent): void {
    const last = this.#points.get(event.pointerId);
    if (!last) return;
    const next = locate(view, event);
    const other = [...this.#points].find(([id]) => id !== event.pointerId)?.[1];
    this.#points.set(event.pointerId, next);
    const { canvas } = this.host;
    if (!other) return panView(canvas, next.x - last.x, next.y - last.y);
    const distance = (point: Point) =>
      Math.hypot(point.x - other.x, point.y - other.y);
    const middle = { x: (next.x + other.x) / 2, y: (next.y + other.y) / 2 };
    zoomView(canvas, distance(next) / Math.max(1, distance(last)), middle);
    panView(canvas, (next.x - last.x) / 2, (next.y - last.y) / 2);
  }

  /** Ctrl or pinch zooms; a plain wheel pans only while the map has the focus. */
  wheel(view: Element, event: WheelEvent): void {
    const { canvas } = this.host;
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      zoomView(
        canvas,
        Math.exp(-event.deltaY * 0.01),
        locate(event.currentTarget as Element, event),
      );
    } else if (this.host.matches(':focus-within')) {
      event.preventDefault();
      panView(canvas, -event.deltaX, -event.deltaY);
    }
  }
}
