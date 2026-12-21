import { clamp } from '../../base/variants.js';
import { KEYBOARD_MIN_INSET, type WarFabSnap, MAX_Z_INDEX } from './fab-placement-rules.js';

/** Space taken by an on-screen keyboard: 0 when pinch-zoomed or when the difference is browser chrome. */
export function computeKeyboardInset(
  view: { innerHeight: number },
  viewport:
    { height: number; offsetTop: number; scale: number } | null | undefined,
): number {
  if (!viewport || viewport.scale > 1.01) return 0;
  const inset = view.innerHeight - viewport.height - viewport.offsetTop;
  return Number.isFinite(inset) && inset >= KEYBOARD_MIN_INSET
    ? Math.round(inset)
    : 0;
}


export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}


/**
 * Extra bottom offset needed so the FAB at `fab` clears every `obstacles` box that overlaps it.
 * `edge` is the bottom of the reference area (viewport or container), `base` the current bottom offset.
 */
export function computeAvoidInset(
  fab: Box,
  obstacles: readonly Box[],
  edge: number,
  base: number,
  gap: number,
): number {
  let inset = 0;
  for (const box of obstacles) {
    const sizeless = box.right <= box.left && box.bottom <= box.top;
    const horizontal = box.left < fab.right && box.right > fab.left;
    const vertical = box.bottom > edge - base - (fab.bottom - fab.top);
    if (sizeless || !horizontal || !vertical || box.top >= edge) continue;
    inset = Math.max(inset, edge - box.top + gap - base);
  }
  return Math.max(0, Math.round(inset));
}


export interface StackMember {
  priority: number;
  height: number;
}


/** Offsets of members already sorted by stacking order: each sits above the heights before it. */
export function computeStackOffsets(
  members: readonly StackMember[],
  gap: number,
): number[] {
  const offsets: number[] = [];
  let total = 0;
  for (const member of members) {
    offsets.push(total);
    total += member.height + gap;
  }
  return offsets;
}


/** Snaps a dragged position to the nearest edge or corner of the free area. */
export function computeSnapPoint(
  point: { x: number; y: number },
  area: { width: number; height: number; margin: { x: number; y: number } },
  mode: WarFabSnap,
): { x: number; y: number } {
  const maxX = Math.max(area.margin.x, area.width - area.margin.x);
  const maxY = Math.max(area.margin.y, area.height - area.margin.y);
  const x = clamp(point.x, area.margin.x, maxX);
  const y = clamp(point.y, area.margin.y, maxY);
  if (mode === 'none') return { x, y };
  const snapX = x - area.margin.x < maxX - x ? area.margin.x : maxX;
  if (mode === 'edge') return { x: snapX, y };
  return { x: snapX, y: y - area.margin.y < maxY - y ? area.margin.y : maxY };
}


/** Stored dragged positions are ratios of the free area, so they survive a resize. */
export function parseStoredPoint(
  value: unknown,
): { x: number; y: number } | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const data = JSON.parse(value) as Record<string, unknown>;
    const { x, y } = data;
    if (
      typeof x === 'number' &&
      typeof y === 'number' &&
      x >= 0 &&
      x <= 1 &&
      y >= 0 &&
      y <= 1
    )
      return { x, y };
  } catch {
    // Corrupt storage is ignored.
  }
  return undefined;
}
/** Parses a z-index into a rounded integer clamped to the allowed range, or undefined when not finite. */
export function parseZIndex(value: unknown): number | undefined {
  const number = typeof value === 'string' ? Number(value) : value;
  if (typeof number !== 'number' || !Number.isFinite(number)) return undefined;
  return Math.round(clamp(number, 0, MAX_Z_INDEX));
}
