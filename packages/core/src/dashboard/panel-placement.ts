/**
 * Auto-placement of panels whose position is omitted (DASH-A02-F04).
 *
 * Framework-free and DOM-free. Pure and deterministic: the same input always
 * gives the same output, and the input is never mutated. Extra user fields on
 * panels are preserved.
 *
 * Normalization. `w` is clamped to 1..columns (a panel wider than the grid is
 * clamped before placement) and `h` is at least 1. Non-integer sizes are
 * floored. `x` and `y` are used only when they are safe integers (negatives
 * become 0); any other value counts as omitted. An explicit `x` is clamped to
 * 0..columns - w.
 *
 * Placement order. Panels are processed in this order, each group in
 * definition order:
 *   1. panels with both x and y,
 *   2. panels with only x or only y,
 *   3. panels with neither.
 * Explicitly positioned panels therefore never move for the benefit of
 * auto-placed ones, and adding an auto-placed panel at the end of the list
 * never moves a panel that was already placed.
 *
 * Free area. A rectangle is free when it overlaps none of the panels already
 * placed. `bottom` is the lowest occupied row edge (0 when nothing is placed).
 *
 * Row-first (neither x nor y). Scan y from 0 to bottom; for each y scan x from
 * 0 to columns - w. Take the first free position. Row `bottom` is always free,
 * so the scan ends and new rows are appended at the bottom when needed.
 *
 * Column-first (neither x nor y). Scan x from 0 to columns - w; for each x scan
 * y from 0 to bottom. Take the first free position. Position (0, bottom) is
 * always free, so the scan ends.
 *
 * Only x given. The panel stays in column x and takes the smallest y at which
 * it fits (first free row for that column).
 *
 * Only y given. The panel is tried in row y, scanning x from 0 to columns - w.
 * If the row has no room, the next row is tried, and so on.
 *
 * Overlapping explicit panels. Definition order wins: the earlier panel keeps
 * its position. The later one keeps its column and moves down to the smallest
 * y at which it is free, and a warning is reported through `warn`
 * (default `console.warn`).
 */

import type { Rect } from './collision-modes.js';

export const panelPlacementStrategies = ['row-first', 'column-first'] as const;
export type PanelPlacementStrategy = (typeof panelPlacementStrategies)[number];

export interface PlacementPanel {
  id: string;
  x?: number | undefined;
  y?: number | undefined;
  w: number;
  h: number;
}

/** A panel with a resolved position and size. */
export type PlacedPanel<T extends PlacementPanel> = T & Rect;

export interface AutoPlaceOptions {
  columns: number;
  /** Default 'row-first'. */
  placementStrategy?: PanelPlacementStrategy;
  /** Receives overlap warnings. Default `console.warn`. */
  warn?: (message: string) => void;
}

interface Entry<T> {
  panel: T;
  index: number;
  w: number;
  h: number;
  x: number | undefined;
  y: number | undefined;
}

const intersects = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const coordinate = (value: number | undefined): number | undefined =>
  typeof value === 'number' && Number.isSafeInteger(value)
    ? Math.max(value, 0)
    : undefined;

const sizeOf = (value: number, max: number): number =>
  Number.isFinite(value) ? Math.min(Math.max(Math.floor(value), 1), max) : 1;

export function autoPlace<T extends PlacementPanel>(
  panels: readonly T[],
  options: AutoPlaceOptions,
): PlacedPanel<T>[] {
  const { columns, placementStrategy = 'row-first' } = options;
  if (!Number.isSafeInteger(columns) || columns < 1)
    throw new RangeError('columns must be a positive integer');
  const warn = options.warn ?? ((message: string) => console.warn(message));
  const seen = new Set<string>();
  for (const panel of panels) {
    const id = String(panel.id);
    if (seen.has(id)) throw new RangeError(`Duplicate id: ${id}`);
    seen.add(id);
  }

  const entries: Entry<T>[] = panels.map((panel, index) => ({
    panel,
    index,
    w: sizeOf(panel.w, columns),
    h: sizeOf(panel.h, Number.POSITIVE_INFINITY),
    x: coordinate(panel.x),
    y: coordinate(panel.y),
  }));
  const rank = (e: Entry<T>): number =>
    e.x !== undefined && e.y !== undefined ? 0 : e.x !== undefined || e.y !== undefined ? 1 : 2;
  const ordered = [...entries].sort((a, b) => rank(a) - rank(b) || a.index - b.index);

  const placed: Rect[] = [];
  const done: { entry: Entry<T>; rect: Rect }[] = [];
  const blocker = (rect: Rect): Rect | undefined =>
    placed.find((other) => intersects(rect, other));
  const bottom = (): number =>
    placed.reduce((max, o) => Math.max(max, o.y + o.h), 0);
  const commit = (entry: Entry<T>, rect: Rect): void => {
    if (!Number.isSafeInteger(rect.y + rect.h))
      throw new RangeError('Layout exceeds the safe integer range');
    placed.push(rect);
    done.push({ entry, rect });
  };
  const dropY = (rect: Rect): number => {
    let y = rect.y;
    for (let hit = blocker({ ...rect, y }); hit; hit = blocker({ ...rect, y }))
      y = hit.y + hit.h;
    return y;
  };
  const rowFirstFrom = (y0: number, w: number, h: number): Rect => {
    for (let y = y0; ; y += 1)
      for (let x = 0; x <= columns - w; x += 1)
        if (!blocker({ x, y, w, h })) return { x, y, w, h };
  };
  const columnFirst = (w: number, h: number): Rect => {
    const limit = bottom();
    for (let x = 0; x <= columns - w; x += 1)
      for (let y = 0; y <= limit; y += 1)
        if (!blocker({ x, y, w, h })) return { x, y, w, h };
    return { x: 0, y: limit, w, h };
  };

  for (const e of ordered) {
    const { w, h } = e;
    const x = e.x === undefined ? undefined : Math.min(e.x, columns - w);
    if (x !== undefined && e.y !== undefined) {
      const rect: Rect = { x, y: e.y, w, h };
      const y = dropY(rect);
      if (y !== rect.y)
        warn(
          `Panel ${e.panel.id} overlaps an earlier panel; definition order wins and it was moved from row ${rect.y + 1} to row ${y + 1}`,
        );
      commit(e, { ...rect, y });
    } else if (x !== undefined) {
      commit(e, { x, y: dropY({ x, y: 0, w, h }), w, h });
    } else if (e.y !== undefined) {
      commit(e, rowFirstFrom(e.y, w, h));
    } else {
      commit(
        e,
        placementStrategy === 'column-first'
          ? columnFirst(w, h)
          : rowFirstFrom(0, w, h),
      );
    }
  }

  return done
    .sort((a, b) => a.entry.index - b.entry.index)
    .map(({ entry, rect }) => ({ ...entry.panel, ...rect }));
}

/** Screen-reader text for a newly placed panel, with 1-based row and column. */
export function placementAnnouncement(
  label: string,
  position: { x: number; y: number },
): string {
  return `Panel ${label} added at row ${position.y + 1}, column ${position.x + 1}`;
}