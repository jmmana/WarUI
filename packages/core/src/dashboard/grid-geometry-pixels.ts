import type { Rect } from './collision-modes.js';
import { type GapOptions, type TrackSpec, type PaddingInput, type Padding, resolveGap, resolvePadding, parseTracks, equalTracks, sizeTracks } from './grid-geometry-tracks.js';

export interface GridGeometryOptions extends GapOptions {
  width: number;
  columns?: number;
  columnTracks?: readonly (string | number | TrackSpec)[];
  trackOverflow?: 'scroll' | 'compress';
  rowHeight?: number;
  rowHeightMode?: 'fixed' | 'ratio';
  /** Row height = column width x rowRatio in 'ratio' mode. */
  rowRatio?: number;
  padding?: PaddingInput;
  rtl?: boolean;
}


export interface GridGeometry {
  columns: number;
  gapX: number;
  gapY: number;
  padding: Padding;
  rowHeight: number;
  columnWidths: number[];
  /** Left edge of each column, from the container's left edge (RTL mirrored). */
  columnOffsets: number[];
  /** Warnings such as a columns / columnTracks conflict. */
  warnings: string[];
  /** Total width used by tracks, gaps and padding. */
  contentWidth: number;
}


export function computeGeometry(options: GridGeometryOptions): GridGeometry {
  const warnings: string[] = [];
  const { x: gapX, y: gapY } = resolveGap(options);
  const padding = resolvePadding(options.padding);
  const tracks = options.columnTracks
    ? parseTracks(options.columnTracks)
    : equalTracks(Math.max(1, Math.floor(options.columns ?? 12)));
  if (
    options.columnTracks &&
    options.columns !== undefined &&
    options.columns !== tracks.length
  )
    warnings.push(
      `columns (${options.columns}) conflicts with columnTracks (${tracks.length}); columnTracks wins`,
    );
  const columns = tracks.length;
  const available = Math.max(0, options.width - padding.left - padding.right);
  const space = Math.max(0, available - gapX * (columns - 1));
  const columnWidths = sizeTracks(space, tracks, options.trackOverflow ?? 'compress');
  const mean = columnWidths.reduce((a, b) => a + b, 0) / columns;
  const rowHeight =
    options.rowHeightMode === 'ratio'
      ? mean * (options.rowRatio ?? 1)
      : (options.rowHeight ?? 80);
  const lefts: number[] = [];
  let cursor = 0;
  for (const w of columnWidths) {
    lefts.push(cursor);
    cursor += w + gapX;
  }
  const inner = cursor - gapX;
  const columnOffsets = columnWidths.map((w, i) =>
    options.rtl
      ? padding.left + inner - (lefts[i] as number) - w
      : padding.left + (lefts[i] as number),
  );
  return {
    columns,
    gapX,
    gapY,
    padding,
    rowHeight,
    columnWidths,
    columnOffsets,
    warnings,
    contentWidth: inner + padding.left + padding.right,
  };
}


export interface PixelRect {
  left: number;
  top: number;
  width: number;
  height: number;
}


export function itemPixelRect(geometry: GridGeometry, item: Rect): PixelRect {
  const first = Math.min(Math.max(item.x, 0), geometry.columns - 1);
  const last = Math.min(item.x + item.w - 1, geometry.columns - 1);
  const spanned = geometry.columnWidths.slice(first, last + 1);
  const width = spanned.reduce((a, b) => a + b, 0) + (spanned.length - 1) * geometry.gapX;
  const left = Math.min(
    ...[first, last].map((i) => geometry.columnOffsets[i] as number),
  );
  return {
    left,
    top: geometry.padding.top + item.y * (geometry.rowHeight + geometry.gapY),
    width,
    height: item.h * geometry.rowHeight + (item.h - 1) * geometry.gapY,
  };
}


export function containerHeight(
  geometry: GridGeometry,
  items: readonly Rect[],
): number {
  const rows = items.reduce((max, i) => Math.max(max, i.y + i.h), 0);
  const body = rows > 0 ? rows * geometry.rowHeight + (rows - 1) * geometry.gapY : 0;
  return geometry.padding.top + body + geometry.padding.bottom;
}


/** Hit test (F26): pixel to cell, or undefined in a gutter, padding or outside. */
export function pixelToCell(
  geometry: GridGeometry,
  px: number,
  py: number,
): { x: number; y: number } | undefined {
  const x = geometry.columnOffsets.findIndex(
    (left, i) => px >= left && px < left + (geometry.columnWidths[i] as number),
  );
  const stride = geometry.rowHeight + geometry.gapY;
  const local = py - geometry.padding.top;
  if (x < 0 || local < 0 || stride <= 0) return undefined;
  const y = Math.floor(local / stride);
  return local - y * stride < geometry.rowHeight ? { x, y } : undefined;
}


/** Nearest cell for a drop point: gutters snap to the closest track. */
export function snapToCell(
  geometry: GridGeometry,
  px: number,
  py: number,
): { x: number; y: number } {
  let x = 0;
  let best = Infinity;
  geometry.columnOffsets.forEach((left, i) => {
    const centre = left + (geometry.columnWidths[i] as number) / 2;
    const d = Math.abs(px - centre);
    if (d < best) {
      best = d;
      x = i;
    }
  });
  const stride = geometry.rowHeight + geometry.gapY;
  const y = Math.max(0, Math.floor((py - geometry.padding.top) / stride));
  return { x, y };
}
