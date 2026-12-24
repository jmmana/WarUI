import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getFloating } from '@warlockcode/warui-core/dock/floating';
import {
  dragSplitter,
  type PaneConstraint,
} from '@warlockcode/warui-core/dock/splits';

/** The smallest share a splitter leaves to a pane, as before. */
const MIN_SHARE = 0.05;

/** Every split of a layout, depth first, floating windows last. */
export function getSplits(layout: DockLayout | null): DockNode[] {
  const found: DockNode[] = [];
  const walk = (node: DockNode): void => {
    if (node.type === 'split') found.push(node);
    node.children?.forEach(walk);
  };
  if (layout)
    [layout.root, ...getFloating(layout).map((w) => w.root)].forEach(walk);
  return found;
}

/** Every splitter in the order they are drawn, as split position and index. */
export function getSplitters(
  layout: DockLayout | null,
): { order: number; index: number }[] {
  const splits = getSplits(layout);
  const found: { order: number; index: number }[] = [];
  const walk = (node: DockNode): void => {
    node.children?.forEach((child, i) => {
      walk(child);
      if (node.type === 'split' && i < (node.children?.length ?? 0) - 1)
        found.push({ order: splits.indexOf(node), index: i });
    });
  };
  if (layout) walk(layout.root);
  return found;
}

/** The id of a split, or its position when the layout gives it none. */
export function getSplitId(node: DockNode, order: number): string {
  return node.id ?? `split-${order}`;
}

/** The share of each child of a split. */
export function getShares(node: DockNode): number[] {
  const sizes = (node['sizes'] as number[] | undefined) ?? [];
  const count = node.children?.length ?? 0;
  return Array.from({ length: count }, (_, i) => sizes[i] ?? 1 / count);
}

/** The limits of the two panes beside a splitter. */
function getLimits(sizes: number[], index: number): PaneConstraint[] {
  const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  const min = Math.min(MIN_SHARE, pair / 2);
  return sizes.map(() => ({ min }));
}

/** The shares after the splitter moves by `delta` of the whole split. */
export function computeSizes(
  sizes: number[],
  index: number,
  delta: number,
): number[] {
  return dragSplitter(sizes, index, delta, getLimits(sizes, index));
}

/** Where a splitter is and how far it can go, as percentages of its split. */
export function computeRange(
  sizes: number[],
  index: number,
): { now: number; min: number; max: number } {
  const percent = (list: number[]): number =>
    Math.round(list.slice(0, index + 1).reduce((a, b) => a + b, 0) * 100);
  return {
    now: percent(sizes),
    min: percent(computeSizes(sizes, index, -1)),
    max: percent(computeSizes(sizes, index, 1)),
  };
}

/** The shares asked for by `setSizes`, or null when they cannot be used. */
export function parseSizes(input: number[], count: number): number[] | null {
  const valid =
    input.length === count && input.every((v) => Number.isFinite(v) && v >= 0);
  const total = valid ? input.reduce((a, b) => a + b, 0) : 0;
  if (total <= 0) return null;
  const min = Math.min(MIN_SHARE, 1 / count);
  const shares = input.map((v) => Math.max(min, v / total));
  const sum = shares.reduce((a, b) => a + b, 0);
  return shares.map((v) => v / sum);
}
