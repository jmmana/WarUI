/**
 * Dashboard grid geometry (DASH-A01-F01 to F11, F26). Pure and DOM-free.
 *
 * Coordinate system: items use integer grid units (x, y, w, h). The geometry
 * maps them to pixels:
 *   available width = width - padding.left - padding.right
 *   track widths    = sizeTracks(available - gapX * (n - 1), tracks)
 *   item width      = sum(spanned tracks) + (w - 1) * gapX
 *   item height     = h * rowHeight + (h - 1) * gapY
 *   container height = padding.top + max(y + h) rows (with gaps) + padding.bottom
 * Precedence for gutters: gapX / gapY win over gap; gap defaults to 0.
 */

import type { Rect } from './collision-modes.js';

export interface GapOptions {
  gap?: number;
  gapX?: number;
  gapY?: number;
}

export function resolveGap(options: GapOptions): { x: number; y: number } {
  const base = Math.max(0, options.gap ?? 0);
  return {
    x: Math.max(0, options.gapX ?? base),
    y: Math.max(0, options.gapY ?? base),
  };
}

export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Shorthand grammar: number (all sides), [v, h], [t, h, b] or [t, r, b, l], or an object. */
export type PaddingInput =
  | number
  | readonly number[]
  | Partial<Padding>
  | undefined;

export function resolvePadding(input: PaddingInput): Padding {
  const clean = (n: number | undefined) => Math.max(0, n ?? 0);
  if (typeof input === 'number') {
    const v = clean(input);
    return { top: v, right: v, bottom: v, left: v };
  }
  if (Array.isArray(input)) {
    const [a = 0, b = a, c = a, d = b] = input as number[];
    return { top: clean(a), right: clean(b), bottom: clean(c), left: clean(d) };
  }
  const o = (input ?? {}) as Partial<Padding>;
  return {
    top: clean(o.top),
    right: clean(o.right),
    bottom: clean(o.bottom),
    left: clean(o.left),
  };
}

export interface TrackSpec {
  fr?: number;
  px?: number;
  min?: number;
  max?: number;
}

/** Parses '2fr', '240px' or a bare number (fr). Throws on anything else. */
export function parseTrack(input: string | number | TrackSpec): TrackSpec {
  if (typeof input === 'object') return input;
  if (typeof input === 'number') return { fr: input };
  const match = /^\s*(\d+(?:\.\d+)?)\s*(fr|px)?\s*$/.exec(input);
  if (!match) throw new RangeError(`Invalid track: ${input}`);
  const value = Number(match[1]);
  if (!(value > 0)) throw new RangeError(`Invalid track: ${input}`);
  return match[2] === 'px' ? { px: value } : { fr: value };
}

export function parseTracks(
  input: readonly (string | number | TrackSpec)[],
): TrackSpec[] {
  return input.map(parseTrack);
}

export function equalTracks(columns: number): TrackSpec[] {
  return Array.from({ length: columns }, () => ({ fr: 1 }));
}

/**
 * Track sizing (F08, F09). Fixed tracks first, then fr tracks share the rest.
 * A track that would break its min or max is frozen at the bound and the rest
 * is redistributed; at most N rounds for N tracks.
 * `overflow: 'scroll'` keeps minimums (the result may exceed `space`);
 * `'compress'` lets fr tracks shrink below their minimum, then fixed tracks
 * shrink proportionally.
 */
export function sizeTracks(
  space: number,
  tracks: readonly TrackSpec[],
  overflow: 'scroll' | 'compress' = 'compress',
): number[] {
  const sizes: (number | undefined)[] = tracks.map((t) =>
    t.px === undefined ? undefined : clampTo(t.px, t.min, t.max),
  );
  const frozen = new Set<number>();
  sizes.forEach((s, i) => s !== undefined && frozen.add(i));
  for (let round = 0; round <= tracks.length; round++) {
    const used = [...frozen].reduce((sum, i) => sum + (sizes[i] ?? 0), 0);
    const free = tracks.map((_, i) => i).filter((i) => !frozen.has(i));
    if (free.length === 0) break;
    const totalFr = free.reduce((sum, i) => sum + (tracks[i]?.fr ?? 1), 0);
    const remaining = Math.max(0, space - used);
    let violated = false;
    for (const i of free) {
      const t = tracks[i] as TrackSpec;
      const share = (remaining * (t.fr ?? 1)) / totalFr;
      const bounded = clampTo(share, t.min, t.max);
      if (bounded !== share) {
        sizes[i] = bounded;
        frozen.add(i);
        violated = true;
        break;
      }
    }
    if (!violated) {
      for (const i of free)
        sizes[i] = (remaining * ((tracks[i] as TrackSpec).fr ?? 1)) / totalFr;
      break;
    }
  }
  const result = sizes.map((s) => s ?? 0);
  const total = result.reduce((a, b) => a + b, 0);
  if (total > space && overflow === 'compress') {
    const fixedIdx = tracks.map((t, i) => (t.px !== undefined ? i : -1)).filter((i) => i >= 0);
    const frIdx = tracks.map((t, i) => (t.px === undefined ? i : -1)).filter((i) => i >= 0);
    const fixedTotal = fixedIdx.reduce((s, i) => s + (result[i] ?? 0), 0);
    const frSpace = Math.max(0, space - fixedTotal);
    const frTotal = frIdx.reduce((s, i) => s + (result[i] ?? 0), 0);
    if (frTotal > 0)
      for (const i of frIdx) result[i] = ((result[i] ?? 0) * frSpace) / frTotal;
    if (fixedTotal > space)
      for (const i of fixedIdx) result[i] = ((result[i] ?? 0) * space) / fixedTotal;
  }
  return result;
}

function clampTo(value: number, min?: number, max?: number): number {
  let v = value;
  if (max !== undefined) v = Math.min(v, max);
  if (min !== undefined) v = Math.max(v, min);
  return v;
}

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
