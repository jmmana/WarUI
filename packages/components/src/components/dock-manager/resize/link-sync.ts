import type { WarDockManager } from '../war-dock-manager.js';
import {
  applyLinked,
  computeLinkedShare,
  computeShare,
  getLinkGroup,
  getLinked,
  type Linked,
} from './link.js';
import { getSplitters, getSplits } from './model.js';
import { getResizeHost, measureSplit } from './session.js';
import { emitWarning } from './warn.js';

/** The members of the group of one splitter, itself first, as they are now. */
function getMembers(
  host: WarDockManager,
  order: number,
  index: number,
): Linked[] {
  const others = getLinked(host, order, index);
  if (!others.length) return [];
  const node = getSplits(getResizeHost(host).current)[order]!;
  const { pixels, space } = measureSplit(host, order);
  return [{ order, index, node, before: pixels, space }, ...others];
}

/**
 * Gives every linked group one position: that of its first member in a split
 * `isLeader` names. Used after sizes come from outside a resize.
 */
export async function syncLinked(
  host: WarDockManager,
  isLeader: (order: number) => boolean,
): Promise<void> {
  const done = new Set<string>();
  for (const { order, index } of getSplitters(getResizeHost(host).current)) {
    const node = getSplits(getResizeHost(host).current)[order];
    const group = node && getLinkGroup(node, index);
    if (!node || !group || !isLeader(order)) continue;
    const key = `${group} ${String(node['orientation'])}`;
    const members = done.has(key) ? [] : getMembers(host, order, index);
    if (!members.length) continue;
    done.add(key);
    const [lead] = members as [Linked];
    const share = computeShare(lead.before, lead.index, lead.space);
    const allowed = computeLinkedShare(members, share);
    if (allowed === null) {
      const text = 'the limits of linked splitters have nothing in common';
      emitWarning(host, key, text, true);
      continue;
    }
    applyLinked(host, members, allowed);
    // The next group may share a split: it measures what is drawn now.
    await host.updateComplete;
  }
}
