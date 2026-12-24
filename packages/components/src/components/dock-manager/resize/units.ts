import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { PaneConstraint } from '@warlockcode/warui-core/dock/splits';
import { getShares } from './model.js';

/** The smallest share a splitter leaves to a pane that sets no `minSize`. */
const MIN_SHARE = 0.05;

/** The options a child of a split may set, all optional. */
export interface SplitChild {
  size?: number | string;
  minSize?: number | string;
  maxSize?: number | string;
  fixed?: boolean;
  resizable?: boolean;
  resizePriority?: number;
  collapsible?: boolean;
  collapsedSize?: number;
  collapseThreshold?: number;
  collapsed?: boolean;
}

/** The options of a child of a split. */
export function getChild(node: DockNode, index: number): SplitChild {
  return (node.children?.[index] ?? {}) as unknown as SplitChild;
}

/** The pixels of a `'240px'` value, or null for any other. */
export function parsePixels(value: unknown): number | null {
  const match = /^\s*(\d+(?:\.\d+)?)px\s*$/.exec(String(value));
  return typeof value === 'string' && match ? Number(match[1]) : null;
}

/** The share of a `'30%'` value, or null for any other. */
export function parsePercent(value: unknown): number | null {
  const match = /^\s*(\d+(?:\.\d+)?)%\s*$/.exec(String(value));
  return typeof value === 'string' && match ? Number(match[1]) / 100 : null;
}

/** A `minSize` or `maxSize` in pixels: a number or `'px'`, or `'%'` of the split. */
export function parseLimit(value: unknown, space: number): number | null {
  if (typeof value === 'number') return value;
  const percent = parsePercent(value);
  return percent === null ? parsePixels(value) : percent * space;
}

/** The weight of each child that shares the space left by pixel panes. */
export function getWeights(node: DockNode): number[] {
  return getShares(node).map(
    (share, i) => parsePercent(getChild(node, i).size) ?? share,
  );
}

/** The configured size of each child: `'240px'`, or its share. */
export function getUnits(node: DockNode): (number | string)[] {
  return getWeights(node).map((share, i) => {
    const { size } = getChild(node, i);
    return parsePixels(size) === null ? share : (size as string);
  });
}

/** True when a child keeps its size. */
export function isFixed(node: DockNode, index: number): boolean {
  const child = getChild(node, index);
  return child.fixed === true || child.resizable === false;
}

/** The limits of every child, in the unit of `space`. */
export function getLimits(
  node: DockNode,
  pixels: number[],
  index: number,
  space: number,
): PaneConstraint[] {
  const pair = (pixels[index] ?? 0) + (pixels[index + 1] ?? 0);
  const floor = Math.min(MIN_SHARE * space, pair / 2);
  return pixels.map((_, i) => {
    const child = getChild(node, i);
    const max = parseLimit(child.maxSize, space);
    if (child.collapsed) {
      const size = child.collapsedSize ?? 0;
      return { min: size, max: size, fixed: true };
    }
    return {
      min: parseLimit(child.minSize, space) ?? floor,
      ...(max === null ? {} : { max }),
      fixed: isFixed(node, i),
    };
  });
}

/** Writes pixel sizes back: pixel panes keep pixels, the others their ratio. */
export function applyPixels(node: DockNode, pixels: number[]): void {
  const weights = getWeights(node);
  // A collapsed pane keeps its share, so expanding it restores its size.
  const flexible = pixels.map((_, i) => {
    const child = getChild(node, i);
    return parsePixels(child.size) === null && !child.collapsed;
  });
  const sum = (list: number[]): number =>
    list.reduce((total, value, i) => total + (flexible[i] ? value : 0), 0);
  const scale = sum(weights) / (sum(pixels) || 1);
  node['sizes'] = pixels.map((value, i) =>
    flexible[i] ? value * scale : (weights[i] ?? 0),
  );
  node.children?.forEach((child, i) => {
    const options = child as unknown as SplitChild;
    if (options.collapsed) return;
    if (!flexible[i]) options.size = `${Math.round(pixels[i] ?? 0)}px`;
    else if (parsePercent(options.size) !== null) delete options.size;
  });
}

/**
 * The pixels asked for by `setSizes`: `'px'` values are exact, numbers and
 * `'%'` share what is left, and the limits of each pane apply.
 */
export function parseRequest(
  node: DockNode,
  input: (number | string)[],
  space: number,
): number[] | null {
  if (input.length !== node.children?.length) return null;
  const exact = input.map(parsePixels);
  const weights = input.map((item, i) =>
    exact[i] === null ? (parsePercent(item) ?? Number(item)) : 0,
  );
  if (weights.some((item) => !Number.isFinite(item) || item < 0)) return null;
  const taken = exact.reduce<number>((sum, item) => sum + (item ?? 0), 0);
  const total = weights.reduce((sum, item) => sum + item, 0);
  if (total <= 0 && taken <= 0) return null;
  const left = Math.max(0, space - taken);
  return input.map((_, i) => {
    const asked = exact[i] ?? (left * (weights[i] ?? 0)) / (total || 1);
    const { minSize, maxSize } = getChild(node, i);
    const min =
      parseLimit(minSize, space) ?? (MIN_SHARE * space) / input.length;
    const max = parseLimit(maxSize, space) ?? Infinity;
    return Math.min(max, Math.max(min, asked));
  });
}
