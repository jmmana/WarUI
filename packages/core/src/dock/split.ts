/**
 * Split containers and resizing (DOCK-A02-F01..F03, issue #290).
 *
 * Pure, framework-free and DOM-free helpers over the plain JSON layout tree.
 * Sizes are fractions that sum to 1 per split. Pixel math always excludes the
 * space taken by splitters, so pane sizes plus splitters equal the container.
 * Nothing here mutates its input.
 */
import { DockLayoutError, type DockNode } from './document-area.js';
import { MIN_SIZE } from './layout.js';

export type SplitOrientation = 'horizontal' | 'vertical';

export interface SplitterAttributes {
  /** Pointer axis that moves the splitter. */
  axis: 'x' | 'y';
  /** CSS cursor shown over and while dragging the splitter. */
  cursor: 'col-resize' | 'row-resize';
  /** Value for the splitter's own aria-orientation. */
  ariaOrientation: 'vertical' | 'horizontal';
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function availableSpace(
  containerPx: number,
  count: number,
  splitterPx: number,
): number {
  if (!Number.isFinite(containerPx)) return 0;
  return Math.max(0, containerPx - splitterPx * Math.max(0, count - 1));
}

/**
 * Maps a split orientation to the drag axis, cursor and aria-orientation of
 * its splitters. A horizontal split (side-by-side panes) has a vertical bar.
 */
export function splitterAttributes(
  orientation: SplitOrientation,
): SplitterAttributes {
  return orientation === 'vertical'
    ? { axis: 'y', cursor: 'row-resize', ariaOrientation: 'horizontal' }
    : { axis: 'x', cursor: 'col-resize', ariaOrientation: 'vertical' };
}

/** Pane sizes in px along the split axis; splitter thickness is excluded. */
export function computePaneSizes(
  sizes: readonly number[],
  containerPx: number,
  splitterPx = 0,
): number[] {
  const available = availableSpace(containerPx, sizes.length, splitterPx);
  return sizes.map((size) => size * available);
}

/**
 * Returns the sizes after dragging the splitter between child `dividerIndex`
 * and the next one by `deltaPx`: the first pane changes by +deltaPx and the
 * second by -deltaPx, clamped to the minimum size. Other children keep their
 * size. A zero-size container or a non-finite delta returns an unchanged copy.
 */
export function dragDivider(
  sizes: readonly number[],
  dividerIndex: number,
  deltaPx: number,
  containerPx: number,
  splitterPx = 0,
  minSize = MIN_SIZE,
): number[] {
  const a = sizes[dividerIndex];
  const b = sizes[dividerIndex + 1];
  const available = availableSpace(containerPx, sizes.length, splitterPx);
  if (
    a === undefined ||
    b === undefined ||
    available <= 0 ||
    !Number.isFinite(deltaPx)
  ) {
    return [...sizes];
  }
  const total = a + b;
  const min = Math.min(minSize, total / 2);
  const next = Math.min(Math.max(a + deltaPx / available, min), total - min);
  const out = [...sizes];
  out[dividerIndex] = next;
  out[dividerIndex + 1] = total - next;
  return out;
}

/**
 * Resolves the pixel rectangle of every node that has an `id`, recursing
 * through nested splits. Resizing a split only changes the rectangles of its
 * own subtree.
 */
export function computeRects(
  root: DockNode,
  width: number,
  height: number,
  splitterPx = 0,
): Map<string, Rect> {
  const rects = new Map<string, Rect>();
  const visit = (node: DockNode, rect: Rect): void => {
    if (node.id !== undefined) rects.set(node.id, rect);
    if (node.type !== 'split') return;
    const children = node.children ?? [];
    if (children.length === 0) return;
    const vertical = node.orientation === 'vertical';
    const sizes =
      Array.isArray(node.sizes) && node.sizes.length === children.length
        ? (node.sizes as number[])
        : children.map(() => 1 / children.length);
    const lengths = computePaneSizes(
      sizes,
      vertical ? rect.height : rect.width,
      splitterPx,
    );
    let offset = vertical ? rect.y : rect.x;
    children.forEach((child, index) => {
      const length = lengths[index] ?? 0;
      visit(
        child,
        vertical
          ? { x: rect.x, y: offset, width: rect.width, height: length }
          : { x: offset, y: rect.y, width: length, height: rect.height },
      );
      offset += length + splitterPx;
    });
  };
  visit(root, { x: 0, y: 0, width, height });
  return rects;
}

/**
 * Returns a new root where split `nodeId` has the given orientation. Sizes and
 * children are kept, so proportions are preserved. Throws DockLayoutError when
 * no split has that id.
 */
export function setSplitOrientation(
  root: DockNode,
  nodeId: string,
  orientation: SplitOrientation,
): DockNode {
  let found = false;
  const rewrite = (node: DockNode): DockNode => {
    const mapped = node.children
      ? { ...node, children: node.children.map(rewrite) }
      : node;
    if (node.id === nodeId && node.type === 'split') {
      found = true;
      return { ...mapped, orientation };
    }
    return mapped;
  };
  const result = rewrite(root);
  if (!found) throw new DockLayoutError(`No split node with id "${nodeId}".`);
  return result;
}