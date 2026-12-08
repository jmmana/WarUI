import type { DiagramPoint, DiagramRect } from './model.js';

export interface DiagramViewportState {
  /** Screen-space translation in CSS pixels. */
  x: number;
  y: number;
  /** Screen pixels per model unit. */
  zoom: number;
  width: number;
  height: number;
}

export interface DiagramZoomLimits {
  minZoom?: number;
  maxZoom?: number;
}

export interface DiagramFitOptions extends DiagramZoomLimits {
  padding?: number;
}

export function getDiagramContentBounds(
  rectangles: readonly DiagramRect[],
): DiagramRect | null {
  if (rectangles.length === 0) return null;
  const left = Math.min(...rectangles.map((rect) => rect.x));
  const top = Math.min(...rectangles.map((rect) => rect.y));
  const right = Math.max(...rectangles.map((rect) => rect.x + rect.width));
  const bottom = Math.max(...rectangles.map((rect) => rect.y + rect.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export function createDiagramViewport(
  width: number,
  height: number,
  zoom = 1,
): DiagramViewportState {
  const viewport = { x: 0, y: 0, zoom, width, height };
  assertDiagramViewport(viewport);
  return viewport;
}

export function assertDiagramViewport(
  value: DiagramViewportState,
): void {
  for (const key of ['x', 'y', 'zoom', 'width', 'height'] as const) {
    if (!Number.isFinite(value[key]))
      throw new RangeError(`Viewport ${key} must be finite.`);
  }
  if (value.zoom <= 0) throw new RangeError('Viewport zoom must be positive.');
  if (value.width < 0 || value.height < 0)
    throw new RangeError('Viewport dimensions cannot be negative.');
}

export function panDiagramViewport(
  viewport: DiagramViewportState,
  delta: DiagramPoint,
): DiagramViewportState {
  const next = { ...viewport, x: viewport.x + delta.x, y: viewport.y + delta.y };
  assertDiagramViewport(next);
  return next;
}

/** Changes scale while keeping the supplied screen-space anchor stationary. */
export function zoomDiagramViewportAt(
  viewport: DiagramViewportState,
  zoom: number,
  anchor: DiagramPoint,
  limits: DiagramZoomLimits = {},
): DiagramViewportState {
  const minZoom = limits.minZoom ?? 0.01;
  const maxZoom = limits.maxZoom ?? 100;
  if (!Number.isFinite(minZoom) || !Number.isFinite(maxZoom) || minZoom <= 0 || maxZoom < minZoom)
    throw new RangeError('Diagram zoom limits are invalid.');
  if (!Number.isFinite(zoom) || !Number.isFinite(anchor.x) || !Number.isFinite(anchor.y))
    throw new RangeError('Zoom and anchor coordinates must be finite.');
  const nextZoom = Math.min(maxZoom, Math.max(minZoom, zoom));
  const ratio = nextZoom / viewport.zoom;
  const next = {
    ...viewport,
    x: anchor.x - (anchor.x - viewport.x) * ratio,
    y: anchor.y - (anchor.y - viewport.y) * ratio,
    zoom: nextZoom,
  };
  assertDiagramViewport(next);
  return next;
}

export function fitDiagramViewportToRect(
  viewport: DiagramViewportState,
  bounds: DiagramRect,
  options: DiagramFitOptions = {},
): DiagramViewportState {
  const padding = options.padding ?? 0;
  const minZoom = options.minZoom ?? 0.01;
  const maxZoom = options.maxZoom ?? 100;
  if (![bounds.x, bounds.y, bounds.width, bounds.height, padding].every(Number.isFinite))
    throw new RangeError('Fit bounds and padding must be finite.');
  if (bounds.width < 0 || bounds.height < 0 || padding < 0)
    throw new RangeError('Fit bounds and padding cannot be negative.');
  if (2 * padding > viewport.width || 2 * padding > viewport.height)
    throw new RangeError('Fit padding exceeds viewport dimensions.');
  if (minZoom <= 0 || maxZoom < minZoom)
    throw new RangeError('Diagram zoom limits are invalid.');
  const availableWidth = viewport.width - 2 * padding;
  const availableHeight = viewport.height - 2 * padding;
  const scaleX = bounds.width === 0 ? Number.POSITIVE_INFINITY : availableWidth / bounds.width;
  const scaleY = bounds.height === 0 ? Number.POSITIVE_INFINITY : availableHeight / bounds.height;
  const rawZoom = Math.min(scaleX, scaleY);
  const zoom = Math.min(maxZoom, Math.max(minZoom, Number.isFinite(rawZoom) ? rawZoom : maxZoom));
  const x = (viewport.width - bounds.width * zoom) / 2 - bounds.x * zoom;
  const y = (viewport.height - bounds.height * zoom) / 2 - bounds.y * zoom;
  const next = { ...viewport, x, y, zoom };
  assertDiagramViewport(next);
  return next;
}

export function fitDiagramViewportToSelection(
  viewport: DiagramViewportState,
  selection: readonly DiagramRect[],
  options: DiagramFitOptions = {},
): DiagramViewportState {
  if (selection.length === 0) return { ...viewport };
  const left = Math.min(...selection.map((rect) => rect.x));
  const top = Math.min(...selection.map((rect) => rect.y));
  const right = Math.max(...selection.map((rect) => rect.x + rect.width));
  const bottom = Math.max(...selection.map((rect) => rect.y + rect.height));
  return fitDiagramViewportToRect(
    viewport,
    { x: left, y: top, width: right - left, height: bottom - top },
    options,
  );
}

/** Keeps the model coordinate at the old viewport centre at the new centre. */
export function resizeDiagramViewport(
  viewport: DiagramViewportState,
  width: number,
  height: number,
): DiagramViewportState {
  const modelCenter = {
    x: (viewport.width / 2 - viewport.x) / viewport.zoom,
    y: (viewport.height / 2 - viewport.y) / viewport.zoom,
  };
  const next = {
    ...viewport,
    width,
    height,
    x: width / 2 - modelCenter.x * viewport.zoom,
    y: height / 2 - modelCenter.y * viewport.zoom,
  };
  assertDiagramViewport(next);
  return next;
}

/** Constrains the visible model rectangle to content plus model-space slack. */
export function constrainDiagramViewport(
  viewport: DiagramViewportState,
  bounds: DiagramRect,
  slack = 0,
): DiagramViewportState {
  if (![bounds.x, bounds.y, bounds.width, bounds.height, slack].every(Number.isFinite))
    throw new RangeError('Viewport bounds and slack must be finite.');
  if (bounds.width < 0 || bounds.height < 0 || slack < 0)
    throw new RangeError('Viewport bounds and slack cannot be negative.');
  const left = bounds.x - slack;
  const top = bounds.y - slack;
  const right = bounds.x + bounds.width + slack;
  const bottom = bounds.y + bounds.height + slack;
  const minX = viewport.width - right * viewport.zoom;
  const maxX = -left * viewport.zoom;
  const minY = viewport.height - bottom * viewport.zoom;
  const maxY = -top * viewport.zoom;
  const x = minX > maxX
    ? (viewport.width - (right - left) * viewport.zoom) / 2 - left * viewport.zoom
    : Math.min(maxX, Math.max(minX, viewport.x));
  const y = minY > maxY
    ? (viewport.height - (bottom - top) * viewport.zoom) / 2 - top * viewport.zoom
    : Math.min(maxY, Math.max(minY, viewport.y));
  return { ...viewport, x, y };
}

/** Pans the minimum screen distance needed to reveal a model-space rectangle. */
export function ensureDiagramRectVisible(
  viewport: DiagramViewportState,
  rect: DiagramRect,
  margin = 0,
): DiagramViewportState {
  if (![rect.x, rect.y, rect.width, rect.height, margin].every(Number.isFinite))
    throw new RangeError('Target rectangle and margin must be finite.');
  if (rect.width < 0 || rect.height < 0 || margin < 0)
    throw new RangeError('Target dimensions and margin cannot be negative.');
  const left = rect.x * viewport.zoom + viewport.x;
  const top = rect.y * viewport.zoom + viewport.y;
  const right = (rect.x + rect.width) * viewport.zoom + viewport.x;
  const bottom = (rect.y + rect.height) * viewport.zoom + viewport.y;
  const dx = left < margin
    ? margin - left
    : right > viewport.width - margin
      ? (rect.width * viewport.zoom > viewport.width - margin * 2 ? margin : viewport.width - margin - right)
      : 0;
  const dy = top < margin
    ? margin - top
    : bottom > viewport.height - margin
      ? (rect.height * viewport.zoom > viewport.height - margin * 2 ? margin : viewport.height - margin - bottom)
      : 0;
  return { ...viewport, x: viewport.x + dx, y: viewport.y + dy };
}

export function getDiagramVisibleNodes<T extends DiagramRect>(
  nodes: readonly T[],
  viewport: DiagramViewportState,
  buffer = 0,
): T[] {
  if (!Number.isFinite(buffer) || buffer < 0)
    throw new RangeError('Render buffer must be a finite non-negative number.');
  const visible = getDiagramVisibleRect(viewport);
  const left = visible.x - buffer;
  const top = visible.y - buffer;
  const right = visible.x + visible.width + buffer;
  const bottom = visible.y + visible.height + buffer;
  return nodes.filter(
    (node) =>
      node.x <= right &&
      node.x + node.width >= left &&
      node.y <= bottom &&
      node.y + node.height >= top,
  );
}

export function calculateDiagramEdgePan(
  pointer: DiagramPoint,
  size: { width: number; height: number },
  edgeSize: number,
  maxSpeed: number,
): DiagramPoint {
  if (![pointer.x, pointer.y, size.width, size.height, edgeSize, maxSpeed].every(Number.isFinite))
    throw new RangeError('Edge-pan inputs must be finite.');
  if (size.width < 0 || size.height < 0 || edgeSize <= 0 || maxSpeed < 0)
    throw new RangeError('Edge-pan dimensions are invalid.');
  const velocity = (position: number, extent: number): number => {
    if (position < edgeSize) return -maxSpeed * Math.min(1, (edgeSize - position) / edgeSize);
    if (position > extent - edgeSize)
      return maxSpeed * Math.min(1, (position - (extent - edgeSize)) / edgeSize);
    return 0;
  };
  return { x: velocity(pointer.x, size.width), y: velocity(pointer.y, size.height) };
}

export function diagramScreenToModel(
  viewport: DiagramViewportState,
  point: DiagramPoint,
): DiagramPoint {
  return { x: (point.x - viewport.x) / viewport.zoom, y: (point.y - viewport.y) / viewport.zoom };
}

export function diagramModelToScreen(
  viewport: DiagramViewportState,
  point: DiagramPoint,
): DiagramPoint {
  return { x: point.x * viewport.zoom + viewport.x, y: point.y * viewport.zoom + viewport.y };
}

export function getDiagramVisibleRect(
  viewport: DiagramViewportState,
): DiagramRect {
  return {
    x: -viewport.x / viewport.zoom,
    y: -viewport.y / viewport.zoom,
    width: viewport.width / viewport.zoom,
    height: viewport.height / viewport.zoom,
  };
}
