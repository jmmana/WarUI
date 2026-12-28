import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { computeFit, getWishes } from './fit.js';
import { getChild, parsePercent, parsePixels } from './units.js';

/** The smallest share of the split a pane without `minSize` is left. */
const FLOOR = 0.05;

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
  const sum = (list: (number | null)[]): number =>
    list.reduce<number>((total, item) => total + (item ?? 0), 0);
  if (sum(weights) <= 0 && sum(exact) <= 0) return null;
  const isShown = input.map((_, i) => !getChild(node, i).collapsed);
  const left = Math.max(0, space - sum(exact));
  const total = sum(weights.map((item, i) => (isShown[i] ? item : 0)));
  const asked = input.map(
    (_, i) => exact[i] ?? (left * (weights[i] ?? 0)) / (total || 1),
  );
  const isExact = exact.map((item) => item !== null);
  const floor = (FLOOR * space) / input.length;
  return computeFit(getWishes(node, asked, isExact, space, floor), space);
}
