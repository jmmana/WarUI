import type { WarDockManager } from '../war-dock-manager.js';
import {
  snapToIncrement,
  snapToPoints,
} from '@warlockcode/warui-core/dock/splits';
import { computeSizes, type Resize } from './session.js';
import { parseLimit } from './units.js';

/** What snapping reads of a resize. */
type Snappable = Pick<
  Resize,
  'node' | 'before' | 'index' | 'space' | 'splitId' | 'snapped'
>;

/** Where the splitter after pane `index` sits, from the start of the split. */
function computePosition(pixels: number[], index: number): number {
  return pixels.slice(0, index + 1).reduce((sum, size) => sum + size, 0);
}

/** The `snapPoints` the splitter can reach, in pixels, in order. */
export function getSnapPositions(resize: Snappable): number[] {
  const { node, before, index, space } = resize;
  const points = (node['snapPoints'] as (number | string)[] | undefined) ?? [];
  const start = computePosition(before, index);
  return points
    .map((point) => parseLimit(point, space))
    .filter((point): point is number => {
      if (point === null) return false;
      const sizes = computeSizes(resize, point - start);
      return Math.abs(computePosition(sizes, index) - point) < 0.5;
    })
    .sort((a, b) => a - b);
}

/** A position on the `snapIncrement` grid of the split. */
function computeGrid(resize: Snappable, position: number): number {
  const { node, space } = resize;
  const increment = Number(node['snapIncrement']);
  if (!(increment > 1)) return position;
  const isFromEnd = node['snapIncrementOrigin'] === 'end';
  const from = isFromEnd ? space - position : position;
  const snapped = snapToIncrement(from, increment);
  return isFromEnd ? space - snapped : snapped;
}

/** Sends `war-snap` when the splitter enters a snap point. */
function emitSnap(
  host: WarDockManager,
  resize: Snappable,
  point: number | null,
): void {
  if (point === (resize.snapped ?? null)) return;
  resize.snapped = point;
  if (point === null) return;
  const { splitId, index, space } = resize;
  host.dispatchEvent(
    new CustomEvent('war-snap', {
      bubbles: true,
      composed: true,
      detail: {
        splitterId: `${splitId}:${index}`,
        splitId,
        index,
        position: point,
        share: point / space,
      },
    }),
  );
}

/**
 * The movement after snapping: to a point within `snapThreshold`, else to the
 * grid. Snap points win over the grid.
 */
export function getSnappedDelta(
  host: WarDockManager,
  resize: Snappable,
  delta: number,
): number {
  const { node, before, index } = resize;
  const start = computePosition(before, index);
  const { snappedTo } = snapToPoints(
    start + delta,
    getSnapPositions(resize),
    Number(node['snapThreshold'] ?? 8),
  );
  emitSnap(host, resize, snappedTo);
  return (snappedTo ?? computeGrid(resize, start + delta)) - start;
}

/** One keyboard step, rounded to the grid of the split. */
export function getSnappedStep(resize: Snappable, delta: number): number {
  const increment = Number(resize.node['snapIncrement']);
  if (!(increment > 1)) return delta;
  const count = Math.max(1, Math.round(Math.abs(delta) / increment));
  const start = computePosition(resize.before, resize.index);
  const target = start + Math.sign(delta) * count * increment;
  return computeGrid(resize, target) - start;
}

/** The way to the next or previous snap point, or null when there is none. */
export function getSnapJump(
  resize: Snappable,
  direction: 1 | -1,
): number | null {
  const start = computePosition(resize.before, resize.index);
  const points = getSnapPositions(resize);
  if (direction < 0) points.reverse();
  const next = points.find((point) => (point - start) * direction > 0.5);
  return next === undefined ? null : next - start;
}
