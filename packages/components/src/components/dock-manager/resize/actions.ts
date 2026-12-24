import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';
import { getTarget, toggleCollapsed } from './collapse.js';
import { getSplits } from './model.js';
import {
  applySizes,
  createResize,
  emitResize,
  getResizeHost,
  type ResizeSource,
} from './session.js';
import { getChild, getWeights, isFixed } from './units.js';
import { resolveProposal } from './veto.js';

/** The weights each split had when it was first seen, for `reset`. */
const initial = new WeakMap<WarDockManager, Map<number, number[]>>();

/** Remembers the sizes of the splits that are new. */
export function syncInitial(host: WarDockManager): void {
  let seen = initial.get(host);
  if (!seen) initial.set(host, (seen = new Map<number, number[]>()));
  for (const [order, node] of getSplits(getResizeHost(host).current).entries())
    if (seen.get(order)?.length !== node.children?.length)
      seen.set(order, getWeights(node));
}

/** The pixels `equalize` and `reset` ask for. */
function computeAction(
  node: DockNode,
  action: string,
  pixels: number[],
  index: number,
  weights: number[],
): number[] {
  const out = [...pixels];
  if (action === 'equalize') {
    const free = out
      .map((_, i) => i)
      .filter((i) => !isFixed(node, i) && !getChild(node, i).collapsed);
    const share = free.reduce((sum, i) => sum + (out[i] ?? 0), 0) / free.length;
    for (const i of free) out[i] = share;
    return out;
  }
  if (isFixed(node, index) || isFixed(node, index + 1)) return out;
  const pair = (out[index] ?? 0) + (out[index + 1] ?? 0);
  const first = weights[index] ?? 1;
  out[index] = (pair * first) / (first + (weights[index + 1] ?? 1) || 1);
  out[index + 1] = pair - out[index];
  return out;
}

/** Applies new sizes as one resize, unless it is refused. */
function applyAction(
  host: WarDockManager,
  order: number,
  index: number,
  source: ResizeSource,
  action: string,
): void {
  const resize = createResize(host, order, index, source);
  if (!resize) return;
  const asked = computeAction(
    resize.node,
    action,
    resize.before,
    index,
    initial.get(host)?.get(order) ?? [],
  );
  if (asked.every((size, i) => size === resize.before[i])) return;
  const next = resolveProposal(host, resize, asked);
  if (next) {
    applySizes(host, resize, next);
    emitResize(host, 'war-resize', resize);
  }
  emitResize(host, 'war-resize-end', resize, !next);
}

/**
 * What a double click or Enter on a splitter does. The splitter's
 * `doubleClickAction` wins over the element's; `collapseOnDoubleClick` set to
 * false only stops a double click from collapsing.
 */
export function handleAction(
  host: WarDockManager,
  order: number,
  index: number,
  source: 'pointer' | 'keyboard',
): void {
  const node = getSplits(getResizeHost(host).current)[order];
  if (!node) return;
  const list = node['splitters'] as
    { doubleClickAction?: string; disabled?: boolean }[] | undefined;
  const action = list?.[index]?.doubleClickAction ?? host.doubleClickAction;
  if (source === 'pointer') {
    const allowed = host.dispatchEvent(
      new CustomEvent('war-splitter-dblclick', {
        bubbles: true,
        composed: true,
        cancelable: true,
        detail: { splitId: node.id, index, action },
      }),
    );
    if (!allowed) return;
  }
  if (list?.[index]?.disabled || action === 'none') return;
  if (action !== 'collapse') {
    applyAction(host, order, index, source, action);
    return;
  }
  const target = getTarget(node, index);
  if (target === null) return;
  if (source === 'pointer' && !host.collapseOnDoubleClick) return;
  const collapsed = !getChild(node, target).collapsed;
  void toggleCollapsed(host, order, target, collapsed, source);
}
