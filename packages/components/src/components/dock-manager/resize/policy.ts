import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitKey, getSplits } from './model.js';
import { getResizeHost, measureSplit, type Measure } from './session.js';
import { applyPixels, getChild, getLimits } from './units.js';

/** The panes of a split in the order that they take a change of size. */
function computeOrder(node: DockNode): number[] {
  const all = (node.children ?? []).map((_, i) => i);
  if (node['resizePolicy'] === 'last') return all.reverse();
  if (node['resizePolicy'] === 'first') return all;
  const rank = (i: number): number =>
    getChild(node, i).resizePriority ?? Number.MAX_SAFE_INTEGER;
  return all.sort((a, b) => rank(a) - rank(b));
}

/** Gives a change of space to the panes in order, each inside its limits. */
function computePolicy(
  node: DockNode,
  before: number[],
  space: number,
): number[] {
  const out = [...before];
  const limits = getLimits(node, before, 0, space);
  let left = space - before.reduce((a, b) => a + b, 0);
  const order = computeOrder(node);
  const only = node['resizePolicy'] !== 'priority';
  for (const i of order) {
    const size = out[i] ?? 0;
    const next = Math.min(
      limits[i]?.max ?? Infinity,
      Math.max(limits[i]?.min ?? 0, size + left),
    );
    out[i] = next;
    left -= next - size;
    if (Math.abs(left) < 0.5 || (only && next === size + left)) break;
  }
  return out;
}

/**
 * Applies `resizePolicy` when the dock changes size. Splits without one keep
 * their proportions, as the layout already does.
 */
export function syncPolicies(host: WarDockManager) {
  const last = new Map<string, number[]>();
  /** Runs `visit` for every laid out split that has a policy. */
  const each = (
    visit: (node: DockNode, order: number, measure: Measure) => void,
  ): void =>
    getSplits(getResizeHost(host).current).forEach((node, order) => {
      const policy = node['resizePolicy'];
      if (!policy || policy === 'proportional') return;
      const measure = measureSplit(host, order);
      if (measure.space > 1) visit(node, order, measure);
    });
  return {
    /** Keeps the sizes a later change of the dock is compared with. */
    record(): void {
      each((node, _, { pixels }) => last.set(getSplitKey(node), pixels));
    },
    apply(): void {
      each((node, order, { pixels, space }) => {
        const key = getSplitKey(node);
        const before = last.get(key);
        const next =
          before?.length === pixels.length
            ? computePolicy(node, before, space)
            : pixels;
        last.set(key, next);
        if (next === pixels) return;
        getResizeHost(host).edit((layout) => {
          const target = getSplits(layout)[order];
          if (target) applyPixels(target, next);
          return layout;
        });
      });
    },
  };
}
