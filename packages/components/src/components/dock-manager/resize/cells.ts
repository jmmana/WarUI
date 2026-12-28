import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getChild, getWeights, isFixed, parsePixels } from './units.js';

/** A limit as CSS: numbers are pixels, `'px'` and `'%'` are kept. */
function formatLimit(value: number | string | undefined): string {
  return typeof value === 'number' ? `${value}px` : (value ?? '');
}

/** True when a pane of the split sets a minimum or a maximum. */
function hasLimits(node: DockNode, count: number): boolean {
  return Array.from({ length: count }, (_, i) => getChild(node, i)).some(
    ({ minSize, maxSize }) => minSize !== undefined || maxSize !== undefined,
  );
}

/**
 * The `flex-grow` of each pane. Pixel and collapsed panes take no part in the
 * free space, so the others must add up to one to fill it.
 */
function computeGrow(node: DockNode, count: number): number[] {
  const weights = getWeights(node).slice(0, count);
  const shares = weights.map((weight, i) => {
    const { size, collapsed } = getChild(node, i);
    return collapsed || parsePixels(size) !== null ? 0 : weight;
  });
  const total = shares.reduce((a, b) => a + b, 0);
  // Percentages under 100 are normalised: the panes leave no gap.
  const isWhole =
    total >= 1 - 1e-9 && shares.every((share, i) => share === weights[i]);
  const filled = isWhole
    ? weights
    : shares.map((share) => share / (total || 1));
  if (!hasLimits(node, count)) return filled;
  // A pane stopped at a limit leaves the others to fill the split. Browsers
  // only give out all the free space when their factors add up to one or more.
  const smallest = Math.min(...filled.filter((share) => share > 0));
  return filled.map((share) => share / (smallest || 1));
}

/**
 * The pixel pane that takes the rest of a split where no pane shares it: the
 * last one that is not fixed; -1 when some pane shares it or all are fixed.
 */
function getLast(node: DockNode, count: number): number {
  const all = Array.from({ length: count }, (_, i) => i);
  const open = all.filter((i) => !getChild(node, i).collapsed);
  if (open.some((i) => parsePixels(getChild(node, i).size) === null)) return -1;
  return open.filter((i) => !isFixed(node, i)).pop() ?? -1;
}

/** Lays out the panes of one split: pixel sizes, limits and fixed panes. */
export function syncCells(node: DockNode, cells: HTMLElement[]): void {
  const vertical = node['orientation'] === 'vertical';
  const split = cells[0]?.parentElement;
  const grow = computeGrow(node, cells.length);
  const last = getLast(node, cells.length);
  cells.forEach((cell, i) => {
    const child = getChild(node, i);
    if (child.collapsed) {
      cell.style.flex = `0 0 ${child.collapsedSize ?? 0}px`;
      cell.style.minWidth = cell.style.minHeight = '';
      cell.style.maxWidth = cell.style.maxHeight = '';
      return;
    }
    const pixels = parsePixels(child.size);
    cell.style.flex =
      pixels === null
        ? `${grow[i] ?? 1} 1 0%`
        : `${i === last ? 1 : 0} ${isFixed(node, i) ? 0 : 1} ${pixels}px`;
    // The split may have turned: the other axis keeps no limit.
    cell.style.minWidth = cell.style.minHeight = '';
    cell.style.maxWidth = cell.style.maxHeight = '';
    cell.style[vertical ? 'minHeight' : 'minWidth'] = formatLimit(
      child.minSize,
    );
    cell.style[vertical ? 'maxHeight' : 'maxWidth'] = formatLimit(
      child.maxSize,
    );
  });
  const limited = cells.some((_, i) => getChild(node, i).minSize !== undefined);
  if (split)
    split.style.overflow = limited
      ? node['minOverflow'] === 'clip'
        ? 'hidden'
        : 'auto'
      : '';
}
