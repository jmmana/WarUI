import { spanSize } from './row-height.js';

export type AspectRounding = 'nearest' | 'up' | 'down';

export interface AspectItem {
  w: number;
  h: number;
  /** A positive number (width / height) or a `'W:H'` string. */
  aspectRatio?: number | string;
  autoHeight?: boolean;
  minH?: number;
  maxH?: number;
}

export interface AspectGrid {
  /** Base column width in pixels (see `baseUnitWidth`). */
  unit: number;
  /** Resolved row height in pixels (see `resolveRowHeight`). */
  rowHeight: number;
  gapX: number;
  gapY: number;
  /** When set, a width adjusted after clamping h never exceeds it. */
  columns?: number;
  /** Default `'nearest'`. */
  aspectRounding?: AspectRounding;
}

export interface AspectResult {
  w: number;
  h: number;
  warnings: string[];
}

const epsilon = 1e-9;
const ratioPattern = /^\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)\s*$/;

/** Parses a number or `'W:H'` string. Returns `undefined` when invalid or not positive. */
export function parseAspectRatio(value: number | string): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : undefined;
  }
  const match = ratioPattern.exec(value);
  if (!match) return undefined;
  const ratio = Number(match[1]) / Number(match[2]);
  return Number.isFinite(ratio) && ratio > 0 ? ratio : undefined;
}

function round(value: number, mode: AspectRounding): number {
  if (mode === 'up') return Math.ceil(value - epsilon);
  if (mode === 'down') return Math.floor(value + epsilon);
  return Math.floor(value + 0.5 + epsilon);
}

/**
 * Derives h from w for an item with an aspect ratio.
 *
 * The pixel width is `w*unit + (w-1)*gapX`. The pixel height of h rows is
 * `h*rowHeight + (h-1)*gapY`, which is linear in h, so the h that best matches
 * `pixelWidth / aspectRatio` is `(target + gapY) / (rowHeight + gapY)` rounded
 * by the rounding mode. h is then clamped to minH/maxH. When the clamp changes
 * h, w is recomputed from the clamped pixel height (nearest, at least 1, at
 * most `columns`) and a warning is added. An explicit h is always overridden.
 * Invalid ratios are ignored with a warning, and aspectRatio wins over
 * autoHeight with a warning.
 */
export function resolveAspect(item: AspectItem, grid: AspectGrid): AspectResult {
  const warnings: string[] = [];
  if (item.aspectRatio === undefined) return { w: item.w, h: item.h, warnings };
  const ratio = parseAspectRatio(item.aspectRatio);
  if (ratio === undefined) {
    warnings.push('Invalid aspectRatio ignored; w and h are unchanged.');
    return { w: item.w, h: item.h, warnings };
  }
  if (!(grid.rowHeight > 0)) {
    throw new RangeError('rowHeight must be positive');
  }
  if (item.autoHeight) {
    warnings.push('aspectRatio takes precedence over autoHeight.');
  }
  let w = item.w;
  const target = spanSize(w, grid.unit, grid.gapX) / ratio;
  const exact = (target + grid.gapY) / (grid.rowHeight + grid.gapY);
  const derived = Math.max(1, round(exact, grid.aspectRounding ?? 'nearest'));
  const minH = Math.max(1, item.minH ?? 1);
  const h = Math.max(minH, Math.min(item.maxH ?? Infinity, derived));
  if (h !== derived) {
    if (grid.unit + grid.gapX > 0) {
      const pixelHeight = spanSize(h, grid.rowHeight, grid.gapY);
      const exactW = (pixelHeight * ratio + grid.gapX) / (grid.unit + grid.gapX);
      w = Math.max(1, round(exactW, 'nearest'));
      if (grid.columns !== undefined) w = Math.min(grid.columns, w);
    }
    warnings.push(`Derived h ${derived} was clamped to ${h}; w adjusted to ${w}.`);
  }
  return { w, h, warnings };
}

/** Text for a polite live region after a keyboard resize. */
export function describeAspectResize(w: number, h: number): string {
  return `Width ${w} ${w === 1 ? 'column' : 'columns'}, height ${h} ${h === 1 ? 'row' : 'rows'}`;
}