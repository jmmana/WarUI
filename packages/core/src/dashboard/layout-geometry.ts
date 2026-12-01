/**
 * Coordinate conversion and hit testing (DASH-A01-F26).
 *
 * Framework-free and DOM-free. All inputs are plain numbers, so the helpers
 * run in Node and Web Workers too.
 *
 * Input space. `pixelToCell` takes coordinates relative to the border box of
 * the grid container, in the scrollable content space. When the container is
 * scrolled, add the scroll offsets. Compute them as
 * `clientX - containerRect.left + scrollLeft`.
 * Known limitation: with CSS transforms or scale on an ancestor,
 * `getBoundingClientRect()` is in transformed space. Divide the offsets by
 * the scale factor, or supply your own container rect, before calling.
 *
 * Column geometry. With `columns` tracks, horizontal gutter `gx`, padding
 * `pl`/`pr` and container `width`:
 *   free = max(0, width - pl - pr - gx * (columns - 1) - sum(px tracks))
 *   fr track size = free * fr / sum(fr)      px track size = its value
 * Tracks default to `columns` tracks of `1fr`. Track i starts at
 * `start(i) = sum(size(j) + gx for j < i)`, measured from the content edge.
 * LTR: rect.left = pl + start. RTL: the content edge is the right edge, so
 * rect.left = width - pr - start - span, and x = 0 is the rightmost column.
 *
 * Row geometry. Row i has height `rowHeights[i]` when given (for example
 * measured auto-sized rows), otherwise `rowHeight`. Rows are unbounded.
 * top(y) = pt + sum(height(i) + gy for i < y).
 *
 * Hit testing. A point belongs to a track when its offset along the logical
 * axis is in [start, end). The logical axis starts at the right edge in RTL,
 * so the edge a rect shares with the next cell is inclusive for the rect:
 * check containment with closed intervals. A point in a gutter reports
 * `inGutter: true`. 'floor' snap gives the cell before the gutter (lower
 * index). 'nearest' gives the closer cell; ties go to the lower index. Points
 * in the container padding, outside the tracks, or before the origin return
 * `null`. Rows below the last item are valid cells.
 */

import {
  renderOrder,
  type LayoutItem,
  type Rect,
} from './collision-modes.js';

export type GridSnap = 'floor' | 'nearest';
/** A number is a fixed pixel size; '2fr' takes a share of the free space. */
export type TrackSize = number | `${number}fr`;

export interface GridGutter {
  x: number;
  y: number;
}

export interface GridPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface GridGeometryOptions {
  columns: number;
  /** Container width in pixels, padding included. */
  width: number;
  /** Default row height in pixels. Must be above 0. */
  rowHeight: number;
  /** Per-row heights (for example measured auto rows). */
  rowHeights?: readonly number[];
  /** One entry per column. Default: all '1fr'. */
  tracks?: readonly TrackSize[];
  /** A number applies to both axes. */
  gutter?: number | GridGutter;
  padding?: number | GridPadding;
  rtl?: boolean;
  /** Default 'floor'. */
  snap?: GridSnap;
  /** Items for `itemAtCell` and `itemsInRect`; a getter is read on each call. */
  items?: readonly LayoutItem[] | (() => readonly LayoutItem[]);
}

export interface CellHit {
  x: number;
  y: number;
  inGutter: boolean;
}

export interface PixelRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GridGeometry {
  pixelToCell(px: number, py: number, snap?: GridSnap): CellHit | null;
  cellToRect(x: number, y: number, w?: number, h?: number): PixelRect;
  /** Topmost item (by z, then input order) covering the cell. */
  itemAtCell(x: number, y: number): LayoutItem | undefined;
  /** Items intersecting a cell rectangle, in render order (bottom to top). */
  itemsInRect(rect: Rect): LayoutItem[];
}

const nonNegative = (value: number, name: string): number => {
  if (!Number.isFinite(value) || value < 0)
    throw new RangeError(`${name} must be a non-negative finite number`);
  return value;
};

function parseTrack(track: TrackSize): { fr: number; px: number } {
  if (typeof track === 'number')
    return { fr: 0, px: nonNegative(track, 'track size') };
  const fr = Number(/^(\d*\.?\d+)fr$/.exec(track)?.[1]);
  if (!Number.isFinite(fr) || fr <= 0)
    throw new RangeError(`Invalid track size: ${String(track)}`);
  return { fr, px: 0 };
}

const num = (list: readonly number[], index: number): number => list[index] ?? 0;

function gutterHit(
  index: number,
  offset: number,
  gap: number,
  snap: GridSnap,
): { index: number; inGutter: boolean } {
  return {
    index: snap === 'nearest' && offset * 2 > gap ? index + 1 : index,
    inGutter: true,
  };
}

/** Finds the track at offset `s`. `tail` continues the list without end. */
function locate(
  s: number,
  sizes: readonly number[],
  gap: number,
  snap: GridSnap,
  tail?: number,
): { index: number; inGutter: boolean } | null {
  if (!(s >= 0)) return null;
  let start = 0;
  for (const [index, size] of sizes.entries()) {
    const end = start + size;
    if (s < end) return { index, inGutter: false };
    if (tail === undefined && index === sizes.length - 1) return null;
    if (s < end + gap) return gutterHit(index, s - end, gap, snap);
    start = end + gap;
  }
  if (tail === undefined) return null;
  const pitch = tail + gap;
  const step = Math.floor((s - start) / pitch);
  const within = s - start - step * pitch;
  const index = sizes.length + step;
  return within < tail
    ? { index, inGutter: false }
    : gutterHit(index, within - tail, gap, snap);
}

const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export function createGridGeometry(options: GridGeometryOptions): GridGeometry {
  const { columns, width, rowHeight, rtl = false, snap: defaultSnap = 'floor' } =
    options;
  if (!Number.isSafeInteger(columns) || columns < 1)
    throw new RangeError('columns must be a positive integer');
  nonNegative(width, 'width');
  if (!Number.isFinite(rowHeight) || rowHeight <= 0)
    throw new RangeError('rowHeight must be a positive finite number');
  const rowOverrides = (options.rowHeights ?? []).map((h) =>
    nonNegative(h, 'rowHeights entry'),
  );
  const gutter = options.gutter ?? 0;
  const gx = nonNegative(typeof gutter === 'number' ? gutter : gutter.x, 'gutter');
  const gy = nonNegative(typeof gutter === 'number' ? gutter : gutter.y, 'gutter');
  const padding = options.padding ?? 0;
  const pad =
    typeof padding === 'number'
      ? { top: padding, right: padding, bottom: padding, left: padding }
      : {
          top: padding.top ?? 0,
          right: padding.right ?? 0,
          bottom: padding.bottom ?? 0,
          left: padding.left ?? 0,
        };
  for (const value of Object.values(pad)) nonNegative(value, 'padding');

  const specs: readonly TrackSize[] =
    options.tracks ?? Array.from({ length: columns }, (): TrackSize => '1fr');
  if (specs.length !== columns)
    throw new RangeError('tracks must have one entry per column');
  const parsed = specs.map(parseTrack);
  const fixed = parsed.reduce((sum, t) => sum + t.px, 0);
  const frTotal = parsed.reduce((sum, t) => sum + t.fr, 0);
  const free = Math.max(0, width - pad.left - pad.right - gx * (columns - 1) - fixed);
  const colSizes = parsed.map((t) => (t.fr > 0 ? (free * t.fr) / frTotal : t.px));
  const colStarts: number[] = [];
  let cursor = 0;
  for (const size of colSizes) {
    colStarts.push(cursor);
    cursor += size + gx;
  }

  const prefix: number[] = [0];
  for (const h of rowOverrides) prefix.push(num(prefix, prefix.length - 1) + h);
  const rowOffset = (row: number): number => {
    const known = Math.min(row, rowOverrides.length);
    return num(prefix, known) + (row - known) * rowHeight + row * gy;
  };

  const list = (): readonly LayoutItem[] => {
    const items = options.items;
    return typeof items === 'function' ? items() : (items ?? []);
  };

  return {
    pixelToCell(px, py, snap = defaultSnap) {
      if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
      const s = rtl ? width - pad.right - px : px - pad.left;
      const col = locate(s, colSizes, gx, snap);
      const row = locate(py - pad.top, rowOverrides, gy, snap, rowHeight);
      if (!col || !row) return null;
      return { x: col.index, y: row.index, inGutter: col.inGutter || row.inGutter };
    },
    cellToRect(x, y, w = 1, h = 1) {
      for (const value of [x, y, w, h])
        if (!Number.isSafeInteger(value))
          throw new RangeError('Cell coordinates must be integers');
      if (x < 0 || y < 0 || w < 1 || h < 1 || x + w > columns)
        throw new RangeError('Cell rectangle is outside the grid');
      const start = num(colStarts, x);
      const last = x + w - 1;
      const span = num(colStarts, last) + num(colSizes, last) - start;
      return {
        left: rtl ? width - pad.right - start - span : pad.left + start,
        top: pad.top + rowOffset(y),
        width: span,
        height: rowOffset(y + h) - rowOffset(y) - gy,
      };
    },
    itemAtCell(x, y) {
      return renderOrder(
        list().filter((item) => overlaps(item, { x, y, w: 1, h: 1 })),
      ).at(-1);
    },
    itemsInRect(rect) {
      if (rect.w < 1 || rect.h < 1) return [];
      return renderOrder(list().filter((item) => overlaps(item, rect)));
    },
  };
}