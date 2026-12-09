/**
 * Normalization, constraints, compaction variants and auto placement
 * (DASH-A01-F05, F06, F14, F20, F21). Pure and DOM-free.
 */

import { collides, type LayoutItem } from './collision-modes.js';
import { byReadingOrder } from './layout-resolve.js';

export interface SizeConstraints {
  minW?: number;
  maxW?: number;
  minH?: number;
  maxH?: number;
}

export type ConstrainedItem = LayoutItem & SizeConstraints;

export interface ConstraintViolation {
  id: string;
  axis: 'w' | 'h';
  requested: number;
  applied: number;
  action: 'clamped' | 'rejected';
}

/**
 * Precedence: maxW is capped at columns; minW wins over maxW; the result is
 * clamped into [minW, maxW]. Same for h without a column cap.
 */
export function constrainSize(
  item: ConstrainedItem,
  w: number,
  h: number,
  columns: number,
  mode: 'clamp' | 'strict' = 'clamp',
): { w: number; h: number; violations: ConstraintViolation[] } {
  const minW = Math.max(1, item.minW ?? 1);
  const maxW = Math.max(minW, Math.min(item.maxW ?? columns, columns));
  const minH = Math.max(1, item.minH ?? 1);
  const maxH = Math.max(minH, item.maxH ?? Infinity);
  const action = mode === 'strict' ? 'rejected' : 'clamped';
  const violations: ConstraintViolation[] = [];
  const nw = Math.min(Math.max(w, minW), maxW);
  const nh = Math.min(Math.max(h, minH), maxH);
  if (nw !== w) violations.push({ id: item.id, axis: 'w', requested: w, applied: mode === 'strict' ? item.w : nw, action });
  if (nh !== h) violations.push({ id: item.id, axis: 'h', requested: h, applied: mode === 'strict' ? item.h : nh, action });
  if (mode === 'strict' && violations.length > 0) return { w: item.w, h: item.h, violations };
  return { w: nw, h: nh, violations };
}

export function applyConstraints<T extends ConstrainedItem>(
  layout: readonly T[],
  columns: number,
): T[] {
  return layout.map((item) => {
    const { w, h } = constrainSize(item, item.w, item.h, columns);
    return { ...item, w, h };
  });
}

export type OverflowStrategy = 'shift' | 'shrink' | 'wrap';

export interface NormalizationCorrection {
  id: string;
  field: 'x' | 'y' | 'w' | 'h';
  from: number;
  to: number;
  rule: string;
}

export interface NormalizationResult<T extends LayoutItem> {
  layout: T[];
  corrections: NormalizationCorrection[];
  /** True only when at least one correction occurred (the layoutNormalized event condition). */
  changed: boolean;
}

/**
 * Rules in order, per item: 1 floor fractions (non-finite becomes 0 or 1),
 * 2 clamp x and y to >= 0, 3 clamp w to [1, columns] and h to >= 1,
 * 4 resolve right-edge overflow with the strategy:
 *   shift  x = columns - w
 *   shrink w = columns - x (x kept; x itself clamped to columns - 1)
 *   wrap   x = 0 and y moved below every item that would collide there
 * Idempotent: a normalized layout is returned unchanged.
 */
export function normalizeGridLayout<T extends LayoutItem>(
  layout: readonly T[],
  columns: number,
  strategy: OverflowStrategy = 'shift',
): NormalizationResult<T> {
  const corrections: NormalizationCorrection[] = [];
  const fix = (item: T, field: 'x' | 'y' | 'w' | 'h', to: number, rule: string) => {
    if (item[field] !== to) {
      corrections.push({ id: item.id, field, from: item[field], to, rule });
      (item as LayoutItem)[field] = to;
    }
  };
  const out: T[] = layout.map((i) => ({ ...i }));
  const sanitize = (v: number, fallback: number) => (Number.isFinite(v) ? Math.floor(v) : fallback);
  for (const item of out) {
    for (const f of ['x', 'y'] as const) {
      fix(item, f, sanitize(item[f], 0), 'floor');
      fix(item, f, Math.max(0, item[f]), 'negative');
    }
    for (const f of ['w', 'h'] as const) {
      fix(item, f, sanitize(item[f], 1), 'floor');
      fix(item, f, Math.max(1, item[f]), 'minimum');
    }
    fix(item, 'w', Math.min(item.w, columns), 'wider-than-grid');
    if (item.x + item.w > columns) {
      if (strategy === 'shift') fix(item, 'x', columns - item.w, 'overflow-shift');
      else if (strategy === 'shrink') {
        fix(item, 'x', Math.min(item.x, columns - 1), 'overflow-shrink');
        fix(item, 'w', columns - item.x, 'overflow-shrink');
      } else {
        fix(item, 'x', 0, 'overflow-wrap');
        const others = out.filter((o) => o !== item);
        const bottom = others
          .filter((o) => collides({ ...item, y: o.y, h: o.h }, o, {}))
          .reduce((max, o) => Math.max(max, o.y + o.h), item.y);
        fix(item, 'y', Math.max(item.y, bottom), 'overflow-wrap');
      }
    }
  }
  return { layout: out, corrections, changed: corrections.length > 0 };
}

/** Horizontal compaction (F14): items float left on their row band, order (x, y, id). */
export function compactHorizontal<T extends LayoutItem>(
  layout: readonly T[],
  columns: number,
  options: { rtl?: boolean } = {},
): T[] {
  const placed: T[] = [];
  const statics = layout.filter((i) => i.static);
  placed.push(...statics.map((i) => ({ ...i })));
  const order = (a: LayoutItem, b: LayoutItem) =>
    a.x - b.x || a.y - b.y || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  for (const item of layout.filter((i) => !i.static).sort(order)) {
    let x = 0;
    const next = { ...item, x };
    while (placed.some((o) => collides(next, o, {}))) {
      next.x = ++x;
      if (x + next.w > columns) {
        next.x = item.x;
        break;
      }
    }
    placed.push(next);
  }
  void options;
  return placed.sort(byReadingOrder);
}

export type Packing = 'none' | 'dense';

export interface AutoPlaceItem {
  id: string;
  w: number;
  h: number;
  x?: number;
  y?: number;
  static?: boolean;
}

/**
 * Auto-placement (F20). Items without x/y are placed in input order.
 * 'dense' scans (y, x) from the top-left and takes the first fit anywhere.
 * 'none' keeps a cursor that never moves back: each item goes at or after the
 * previous one in reading order, so earlier holes stay unused.
 * Items with explicit coordinates are placed first as obstacles.
 */
export function autoPlace(
  items: readonly AutoPlaceItem[],
  columns: number,
  packing: Packing = 'dense',
): LayoutItem[] {
  const placed: LayoutItem[] = items
    .filter((i) => i.x !== undefined && i.y !== undefined)
    .map((i) => ({ id: i.id, x: i.x as number, y: i.y as number, w: Math.min(i.w, columns), h: i.h, static: i.static }));
  let cursor = { x: 0, y: 0 };
  for (const item of items.filter((i) => i.x === undefined || i.y === undefined)) {
    const w = Math.min(Math.max(1, item.w), columns);
    const h = Math.max(1, item.h);
    const candidate: LayoutItem = { id: item.id, x: 0, y: packing === 'dense' ? 0 : cursor.y, w, h };
    if (packing !== 'dense') candidate.x = cursor.x;
    for (;;) {
      if (candidate.x + w > columns) {
        candidate.x = 0;
        candidate.y++;
        continue;
      }
      if (!placed.some((o) => collides(candidate, o, {}))) break;
      candidate.x++;
    }
    placed.push(candidate);
    cursor = { x: candidate.x + w, y: candidate.y };
  }
  return placed.sort(byReadingOrder);
}

export function occupancy(layout: readonly LayoutItem[], columns: number): number {
  const rows = layout.reduce((max, i) => Math.max(max, i.y + i.h), 0);
  if (rows === 0) return 0;
  return layout.reduce((sum, i) => sum + i.w * i.h, 0) / (rows * columns);
}

export type MaxRowsPolicy = 'reject' | 'clip' | 'extend';

export interface MaxRowsResult<T extends LayoutItem> {
  layout: T[];
  /** Ids that could not be placed within maxRows (reject policy: not placed, clip: shrunk). */
  overflow: string[];
}

/**
 * Bounded grid (F21). Items are visited in reading order; an item whose
 * bottom exceeds maxRows is handled by the policy:
 *   reject  removed from the layout and reported in `overflow`
 *   clip    h reduced to the rows left (removed when none remain)
 *   extend  kept as is (the grid grows), still reported in `overflow`
 */
export function applyMaxRows<T extends LayoutItem>(
  layout: readonly T[],
  maxRows: number,
  policy: MaxRowsPolicy = 'reject',
): MaxRowsResult<T> {
  const out: T[] = [];
  const overflow: string[] = [];
  for (const item of [...layout].sort(byReadingOrder)) {
    if (item.y + item.h <= maxRows) {
      out.push({ ...item });
      continue;
    }
    overflow.push(item.id);
    if (policy === 'extend') out.push({ ...item });
    else if (policy === 'clip' && item.y < maxRows)
      out.push({ ...item, h: maxRows - item.y });
  }
  return { layout: out, overflow };
}

/** Raises an item above every other z value (F18). Pure. */
export function bringToFront<T extends LayoutItem>(layout: readonly T[], id: string): T[] {
  const top = layout.reduce((max, i) => Math.max(max, i.z ?? 0), 0);
  return layout.map((i) => (i.id === id ? { ...i, z: top + 1 } : { ...i }));
}

/** Lowers an item below every other z value (F18). Pure. */
export function sendToBack<T extends LayoutItem>(layout: readonly T[], id: string): T[] {
  const bottom = layout.reduce((min, i) => Math.min(min, i.z ?? 0), 0);
  return layout.map((i) => (i.id === id ? { ...i, z: bottom - 1 } : { ...i }));
}

/** Render order: ascending z, ties by input index (F18). */
export function renderOrder<T extends LayoutItem>(layout: readonly T[]): T[] {
  return layout
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (a.item.z ?? 0) - (b.item.z ?? 0) || a.index - b.index)
    .map((e) => e.item);
}
