import { type GridGeometry, itemPixelRect } from './grid-geometry-pixels.js';
import { clampTo } from './grid-geometry-tracks.js';

export type AspectRounding = 'nearest' | 'up' | 'down';


export function parseAspectRatio(input: number | string): number {
  if (typeof input === 'number') {
    if (!(input > 0)) throw new RangeError('aspectRatio must be positive');
    return input;
  }
  const m = /^\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(input);
  if (!m || !(Number(m[1]) > 0) || !(Number(m[2]) > 0))
    throw new RangeError(`Invalid aspect ratio: ${input}`);
  return Number(m[1]) / Number(m[2]);
}


/**
 * Derives h from the pixel width of a w-wide item (F11). Pixel height of h
 * rows is h * rowHeight + (h - 1) * gapY, so the ideal row count is
 * (target + gapY) / (rowHeight + gapY).
 */
export function deriveHeightForAspect(
  geometry: GridGeometry,
  item: { x: number; w: number },
  aspectRatio: number | string,
  rounding: AspectRounding = 'nearest',
  limits: { minH?: number; maxH?: number } = {},
): number {
  const ratio = parseAspectRatio(aspectRatio);
  const width = itemPixelRect(geometry, { x: item.x, y: 0, w: item.w, h: 1 }).width;
  const ideal = (width / ratio + geometry.gapY) / (geometry.rowHeight + geometry.gapY);
  const h =
    rounding === 'up' ? Math.ceil(ideal - 1e-9) : rounding === 'down' ? Math.floor(ideal + 1e-9) : Math.round(ideal);
  return clampTo(Math.max(1, h), limits.minH, limits.maxH);
}


/** Smallest row count whose pixel height fits the content (F12). */
export function rowsForContentHeight(
  geometry: GridGeometry,
  contentHeight: number,
  limits: { minH?: number; maxH?: number } = {},
): number {
  const rows = Math.ceil(
    (Math.max(0, contentHeight) + geometry.gapY) / (geometry.rowHeight + geometry.gapY) - 1e-9,
  );
  return clampTo(Math.max(1, rows), limits.minH, limits.maxH);
}
