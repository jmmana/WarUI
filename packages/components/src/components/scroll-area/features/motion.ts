import type { WarScrollArea } from '../war-scroll-area.js';

type Self = Pick<
  WarScrollArea,
  'zoom' | 'zoomOrigin' | 'scrollTo' | 'scrollBy' | 'updateComplete' | 'ownerDocument'
> & {
  viewport: HTMLElement | null;
  auto: number;
  autoDelta: { x: number; y: number };
};

/** Zooms the content around a point. */
export function zoomTo(
  host: WarScrollArea,
  zoom: number,
  origin?: { x: number; y: number },
): void {
  const self = host as unknown as Self;
  const next = Math.min(4, Math.max(0.25, zoom));
  const viewport = self.viewport;
  const previous = self.zoom;
  if (!viewport || next === previous) return;
  const point =
    origin ??
    (self.zoomOrigin === 'start'
      ? { x: 0, y: 0 }
      : { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 });
  const top = (viewport.scrollTop + point.y) * (next / previous) - point.y;
  const left =
    (Math.abs(viewport.scrollLeft) + point.x) * (next / previous) - point.x;
  self.zoom = next;
  void self.updateComplete.then(() =>
    self.scrollTo({ top, left, behavior: 'instant' }),
  );
}
/** Scrolls by a step every frame until stopped. */
export function startAutoScroll(host: WarScrollArea, x: number, y: number): void {
  const self = host as unknown as Self;
  self.autoDelta = { x, y };
  const view = self.ownerDocument.defaultView;
  if (self.auto || !view) return;
  const step = () => {
    self.scrollBy({
      left: self.autoDelta.x,
      top: self.autoDelta.y,
      behavior: 'instant',
    });
    self.auto = view.requestAnimationFrame(step);
  };
  self.auto = view.requestAnimationFrame(step);
}
