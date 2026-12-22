/** Pure geometry of zoom, rotation and page sizes. */
import type { WarPdfViewerZoom } from './pdf-viewer-types.js';

/** CSS pixels per PDF point at 100 %. */
export const CSS_UNITS = 96 / 72;

export const ZOOM_STEPS: readonly number[] = [
  25, 33, 50, 67, 75, 90, 100, 125, 150, 175, 200, 250, 300, 400, 500,
];

export interface PageSize {
  width: number;
  height: number;
}

/** Snaps any angle to 0, 90, 180 or 270. */
export function getRotation(degrees: number): number {
  const quarter = Math.round((Number(degrees) || 0) / 90);
  return (((quarter % 4) + 4) % 4) * 90;
}

/** The size of a page as shown after a rotation. */
export function getRotatedSize(size: PageSize, rotation: number): PageSize {
  return rotation % 180
    ? { width: size.height, height: size.width }
    : size;
}

/** Keeps a percentage inside the limits. */
export function getClampedZoom(
  percent: number,
  min: number,
  max: number,
): number {
  return Math.min(max, Math.max(min, percent));
}

/** CSS pixels per point for a zoom setting inside a viewport. */
export function getScale(
  zoom: WarPdfViewerZoom,
  page: PageSize,
  box: PageSize,
  limits: { min: number; max: number },
): number {
  if (typeof zoom === 'number')
    return (getClampedZoom(zoom, limits.min, limits.max) / 100) * CSS_UNITS;
  if (!box.width || !page.width) return CSS_UNITS;
  const wide = box.width / page.width;
  const fit =
    zoom === 'fit-page' && box.height
      ? Math.min(wide, box.height / page.height)
      : wide;
  return Math.min(fit, (limits.max / 100) * CSS_UNITS);
}

/** The next preset above (`1`) or below (`-1`) a percentage. */
export function getZoomStep(percent: number, direction: 1 | -1): number {
  const rounded = Math.round(percent);
  const found =
    direction > 0
      ? ZOOM_STEPS.find((step) => step > rounded)
      : [...ZOOM_STEPS].reverse().find((step) => step < rounded);
  return found ?? (direction > 0 ? rounded : Math.min(rounded, ZOOM_STEPS[0]!));
}

/** Reads the `zoom` attribute: `fit-width`, `fit-page` or a percentage. */
export function parseZoom(value: string | null): WarPdfViewerZoom {
  if (value === 'fit-page' || value === 'fit-width') return value;
  const percent = Number.parseFloat(value ?? '');
  return Number.isFinite(percent) && percent > 0 ? percent : 'fit-width';
}
