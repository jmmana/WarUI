import type { DiagramHost } from './diagram-host.js';

/** Centres the view on the pointed place of the minimap. */
export function handleMinimapPointer(host: DiagramHost, event: PointerEvent, begin = false): void {
  if (begin) host.minimapPointer = true;
  event.preventDefault();
  const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
  const bounds = host.getContentBounds();
  if (!bounds || rect.width <= 0 || rect.height <= 0) return;
  const x = bounds.x + ((event.clientX - rect.left) / rect.width) * bounds.width;
  const y = bounds.y + ((event.clientY - rect.top) / rect.height) * bounds.height;
  const { viewport } = host;
  host.setViewport(
    { ...viewport, x: viewport.width / 2 - x * viewport.zoom, y: viewport.height / 2 - y * viewport.zoom },
    { recordHistory: begin },
  );
}
