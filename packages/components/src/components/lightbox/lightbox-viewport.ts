import { clampPan, initialView, zoomAround, type WarLightboxView } from './lightbox-model.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Computes zoomLevel for WarLightbox. */
export function zoomLevel(host: LightboxHost): number {
  return host.view.zoom;
}

/** Computes stageBox for WarLightbox. */
export function stageBox(host: LightboxHost): DOMRect | undefined {
  return host.renderRoot?.querySelector('.stage')?.getBoundingClientRect();
}

/** Executes setView for WarLightbox. */
export function setView(host: LightboxHost, view: WarLightboxView): void {
  const box = host.stageBox;
  const next =
    host.panLimit && box ? clampPan(view, box.width, box.height) : view;
  const changed = next.zoom !== host.view.zoom;
  host.view = next;
  if (changed) host.send('zoom-change', { zoom: next.zoom });
  host.requestUpdate();
}

/** Computes canZoom for WarLightbox. */
export function canZoom(host: LightboxHost): boolean {
  const item = host.current;
  if (!item || !host.zoomable) return false;
  const type = host.typeOf(item);
  return (
    type === 'image' ||
    (host.zoomMedia && (type === 'video' || type === 'iframe'))
  );
}

/** Executes zoomTo for WarLightbox. */
export function zoomTo(host: LightboxHost, zoom: number, x = 0, y = 0): void {
  if (!host.canZoom) return;
  const level = Math.min(host.maxZoom, Math.max(host.minZoom, zoom));
  host.setView(zoomAround(host.view, level, x, y));
}

/** Executes zoomIn for WarLightbox. */
export function zoomIn(host: LightboxHost): void {
  host.zoomTo(host.view.zoom * host.zoomStep);
}

/** Executes zoomOut for WarLightbox. */
export function zoomOut(host: LightboxHost): void {
  host.zoomTo(host.view.zoom / host.zoomStep);
}

/** Executes panBy for WarLightbox. */
export function panBy(host: LightboxHost, x: number, y: number): void {
  host.setView({ ...host.view, x: host.view.x + x, y: host.view.y + y });
}

/** Executes rotate for WarLightbox. */
export function rotate(host: LightboxHost, degrees = 90): void {
  host.setView({ ...host.view, rotation: host.view.rotation + degrees });
}

/** Executes flip for WarLightbox. */
export function flip(host: LightboxHost, axis: 'x' | 'y' = 'x'): void {
  const key = axis === 'x' ? 'flipX' : 'flipY';
  host.setView({ ...host.view, [key]: !host.view[key] });
}

/** Executes resetView for WarLightbox. */
export function resetView(host: LightboxHost): void {
  host.setView(initialView());
}

/** Executes pixelAt for WarLightbox. */
export function pixelAt(host: LightboxHost, x: number, y: number): string {
  const image = host.renderRoot.querySelector<HTMLImageElement>('img.media');
  if (!image) return '';
  const canvas = host.ownerDocument.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return '';
  try {
    context.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return `x ${x}, y ${y}: R ${r} G ${g} B ${b}`;
  } catch {
    return `x ${x}, y ${y}`;
  }
}

/** Executes inspect for WarLightbox. */
export function inspect(host: LightboxHost, event: PointerEvent): void {
  const image = host.renderRoot.querySelector<HTMLImageElement>('img.media');
  if (!image?.naturalWidth) return;
  const box = image.getBoundingClientRect();
  const scale = Math.min(
    box.width / image.naturalWidth,
    box.height / image.naturalHeight,
  );
  const x = Math.floor(
    (event.clientX - box.x - (box.width - image.naturalWidth * scale) / 2) /
      scale,
  );
  const y = Math.floor(
    (event.clientY - box.y - (box.height - image.naturalHeight * scale) / 2) /
      scale,
  );
  if (x < 0 || y < 0 || x >= image.naturalWidth || y >= image.naturalHeight)
    return;
  host.pixel = host.pixelAt(x, y);
  host.requestUpdate();
}
