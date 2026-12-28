import type { WarDockManager } from '../war-dock-manager.js';
import { getTarget, toggleCollapsed } from './collapse.js';
import {
  applySizes,
  computeSizes,
  emitResize,
  emitStart,
  getSplit,
  type Resize,
} from './session.js';
import { getChild, isFixed, parseLimit } from './units.js';
import { getLinks } from './link.js';
import { resolveProposal } from './veto.js';
import { emitWarning } from './warn.js';

interface Memory {
  before: number[];
  after: number[];
  delta: number;
}

/** What the last drag of a splitter did, for `restoreOnReverse`. */
const last = new WeakMap<WarDockManager, Map<string, Memory>>();

/** Continues the previous drag of this splitter when the split asks for it. */
export function createOrigin(host: WarDockManager, resize: Resize): void {
  const memory = last.get(host)?.get(`${resize.order}:${resize.index}`);
  if (!resize.node['restoreOnReverse'] || !memory) return;
  if (memory.after.every((v, i) => Math.abs(v - (resize.before[i] ?? 0)) < 1))
    resize.origin = { pixels: memory.before, delta: memory.delta };
}

/** Remembers how far a drag went. */
export function setMemory(
  host: WarDockManager,
  resize: Resize,
  delta: number,
): void {
  let map = last.get(host);
  if (!map) last.set(host, (map = new Map<string, Memory>()));
  map.set(`${resize.order}:${resize.index}`, {
    before: resize.origin?.pixels ?? resize.before,
    after: resize.after,
    delta: delta + (resize.origin?.delta ?? 0),
  });
}

/**
 * Expands a collapsed pane that the splitter is dragged away from, straight to
 * its minimum or to where the pointer is, and goes on dragging from there.
 * Returns true when this step is done with.
 */
function handleExpand(
  host: WarDockManager,
  resize: Resize,
  delta: number,
): boolean {
  const { order, index, space } = resize;
  const target = getTarget(resize.node, index);
  if (target === null || !getChild(resize.node, target).collapsed) return false;
  const child = getChild(resize.node, target);
  const collapsedSize = child.collapsedSize ?? 0;
  const outward = target === index ? delta : -delta;
  if (
    outward <=
    Math.max(1, (getThreshold(host, resize, target) ?? 0) - collapsedSize)
  )
    return true;
  void toggleCollapsed(host, order, target, false, 'pointer');
  const node = getSplit(host, order);
  // A listener refused it.
  if (!node || getChild(node, target).collapsed) return true;
  const other = target === index ? index + 1 : index;
  const pair = (resize.before[target] ?? 0) + (resize.before[other] ?? 0);
  const min = parseLimit(child.minSize, space) ?? 0;
  const base = Math.min(pair, Math.max(min, collapsedSize));
  const at = (size: number): number[] => {
    const sizes = [...resize.before];
    sizes[target] = Math.min(pair, size);
    sizes[other] = pair - sizes[target];
    return sizes;
  };
  resize.node = node;
  resize.expanded = target;
  // The splitter can move its group again.
  resize.links = getLinks(host, order, [index]);
  // Later moves count from the minimum, so the splitter meets the pointer.
  const shift = (base - collapsedSize) * (target === index ? -1 : 1);
  resize.origin = { pixels: at(base), delta: shift };
  emitStart(host, resize);
  applySizes(host, resize, at(Math.max(min, collapsedSize + outward)));
  emitResize(host, 'war-resize', resize);
  return true;
}

/**
 * The collapse threshold of a pane, held to its `minSize`; a fixed pane has
 * none.
 */
function getThreshold(
  host: WarDockManager,
  resize: Resize,
  index: number,
): number | undefined {
  const { node, space, splitId } = resize;
  const { collapseThreshold, minSize } = getChild(node, index);
  if (collapseThreshold === undefined || isFixed(node, index)) return undefined;
  const min = parseLimit(minSize, space);
  if (min === null || collapseThreshold <= min) return collapseThreshold;
  emitWarning(
    host,
    `threshold ${splitId} ${index}`,
    `collapseThreshold ${collapseThreshold} is above minSize; ${min} is used`,
  );
  return min;
}

/** True when the pointer asks for less than the pane's collapse threshold. */
export function isBelowThreshold(
  host: WarDockManager,
  resize: Resize,
  delta: number,
): number | null {
  const { node, index, before } = resize;
  const target = getTarget(node, index);
  if (target === null) return null;
  if (getChild(node, target).collapsed) return null;
  const collapseThreshold = getThreshold(host, resize, target);
  if (collapseThreshold === undefined) return null;
  const size = (before[target] ?? 0) + (target === index ? delta : -delta);
  return size < collapseThreshold ? target : null;
}

/** Writes the sizes for a splitter moved by `delta`, if they are accepted. */
export function applyDrag(
  host: WarDockManager,
  resize: Resize,
  delta: number,
): void {
  if (handleExpand(host, resize, delta)) return;
  const before = resize.origin?.pixels ?? resize.before;
  const total = delta + (resize.origin?.delta ?? 0);
  const sizes = computeSizes({ ...resize, before }, total);
  if (
    sizes.every((value, i) => Math.abs(value - (resize.after[i] ?? 0)) < 1e-6)
  )
    return;
  const next = resolveProposal(host, resize, sizes);
  if (!next) return;
  applySizes(host, resize, next);
  emitResize(host, 'war-resize', resize);
}
