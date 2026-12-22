import type { GeoBounds } from './geo-types.js';

/** Maps projected units to base pixels: `x * scale + dx`. */
export interface GeoFit {
  scale: number;
  dx: number;
  dy: number;
}

/** Zoom over the base pixels: a base point is shown at `point * k + (x, y)`. */
export interface GeoView {
  k: number;
  x: number;
  y: number;
}

/** Bounds that contain nothing yet. */
export function createBounds(): GeoBounds {
  return [Infinity, Infinity, -Infinity, -Infinity];
}

/** Grows bounds to contain a point. */
export function extendBounds(bounds: GeoBounds, x: number, y: number): void {
  if (x < bounds[0]) bounds[0] = x;
  if (y < bounds[1]) bounds[1] = y;
  if (x > bounds[2]) bounds[2] = x;
  if (y > bounds[3]) bounds[3] = y;
}

/** The fit that centres projected bounds in a box, keeping their shape. */
export function fitBounds(
  bounds: GeoBounds,
  width: number,
  height: number,
  padding = 8,
): GeoFit {
  const [x0, y0, x1, y1] = bounds;
  if (x0 > x1) return { scale: 1, dx: width / 2, dy: height / 2 };
  const scale = Math.min(
    (width - padding * 2) / Math.max(x1 - x0, 1e-6),
    (height - padding * 2) / Math.max(y1 - y0, 1e-6),
  );
  return {
    scale,
    dx: width / 2 - ((x0 + x1) / 2) * scale,
    dy: height / 2 - ((y0 + y1) / 2) * scale,
  };
}

/** Keeps the zoomed map covering the box, with the zoom in `[1, maxZoom]`. */
export function clampView(
  view: GeoView,
  width: number,
  height: number,
  maxZoom: number,
): GeoView {
  const k = Math.max(1, Math.min(maxZoom, view.k));
  return {
    k,
    x: Math.max(width * (1 - k), Math.min(0, view.x)),
    y: Math.max(height * (1 - k), Math.min(0, view.y)),
  };
}

/** Zooms by `factor` keeping the shown point `(px, py)` still (not clamped). */
export function zoomAt(
  view: GeoView,
  factor: number,
  px: number,
  py: number,
): GeoView {
  return {
    k: view.k * factor,
    x: px - (px - view.x) * factor,
    y: py - (py - view.y) * factor,
  };
}

/** The view that shows the base-pixel bounds as large as allowed. */
export function viewBounds(
  bounds: GeoBounds,
  width: number,
  height: number,
  maxZoom: number,
): GeoView {
  const [x0, y0, x1, y1] = bounds;
  const k = Math.max(
    1,
    Math.min(
      maxZoom,
      0.9 *
        Math.min(
          width / Math.max(x1 - x0, 1e-6),
          height / Math.max(y1 - y0, 1e-6),
        ),
    ),
  );
  return clampView(
    {
      k,
      x: width / 2 - ((x0 + x1) / 2) * k,
      y: height / 2 - ((y0 + y1) / 2) * k,
    },
    width,
    height,
    maxZoom,
  );
}

/** Index of the nearest point in an arrow-key direction, or -1. */
export function findNeighbour(
  points: readonly (readonly [number, number])[],
  from: number,
  key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight',
): number {
  const [x, y] = points[from]!;
  const [ux, uy] = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  }[key] as [number, number];
  let best = -1;
  let score = Infinity;
  points.forEach(([px, py], i) => {
    const along = (px - x) * ux + (py - y) * uy;
    if (i === from || along <= 0) return;
    const across = Math.abs((px - x) * uy - (py - y) * ux);
    const cost = along + across * 2;
    if (cost < score) {
      score = cost;
      best = i;
    }
  });
  return best;
}
