/** Zoom: double-click and pinch zoom of a slide (`zoomable`). */
import type { WarCarousel } from '../war-carousel.js';

interface ZoomHost {
  zoom: Map<number, { x: number; y: number }>;
  pinchStart: number;
  slides: HTMLElement[];
  activeIndex: number;
  virtualize: boolean;
  virtualFrom: number;
  send(name: string, detail: unknown): boolean;
}
const h = (host: WarCarousel): ZoomHost => host as unknown as ZoomHost;

export function setZoom(
  host: WarCarousel,
  slide: HTMLElement,
  scale: number,
  point?: { clientX: number; clientY: number },
): void {
  const rect = slide.getBoundingClientRect();
  if (point && rect.width) {
    slide.style.setProperty(
      '--war-zoom-x',
      `${((point.clientX - rect.left) / rect.width) * 100}%`,
    );
    slide.style.setProperty(
      '--war-zoom-y',
      `${((point.clientY - rect.top) / rect.height) * 100}%`,
    );
  }
  const clamped = Math.min(4, Math.max(1, scale));
  slide.style.setProperty('--war-zoom', String(clamped));
  slide.toggleAttribute('data-war-zoomed', clamped > 1);
  h(host).send('zoom', { index: host.slides.indexOf(slide), scale: clamped });
}

const pinchDistance = (host: WarCarousel): number => {
  const [a, b] = [...h(host).zoom.values()];
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
};

export function trackPinch(host: WarCarousel, event: PointerEvent): void {
  const s = h(host);
  s.zoom.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (s.zoom.size === 2) s.pinchStart = pinchDistance(host);
}

export function pinch(host: WarCarousel, event: PointerEvent): void {
  const s = h(host);
  s.zoom.set(event.pointerId, { x: event.clientX, y: event.clientY });
  const slide = s.slides[s.activeIndex - (s.virtualize ? s.virtualFrom : 0)];
  if (!slide || !s.pinchStart) return;
  const current = Number(slide.style.getPropertyValue('--war-zoom')) || 1;
  const next = current * (pinchDistance(host) / s.pinchStart);
  s.pinchStart = pinchDistance(host);
  setZoom(host, slide, next);
}
