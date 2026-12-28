import type { WarDockManager } from '../war-dock-manager.js';
import { isAnimating } from './animate.js';
import {
  applyLinked,
  computeLinkedPosition,
  emitDisabled,
  getLinked,
  type Linked,
} from './link.js';
import {
  computePosition,
  getGroupKey,
  getLinkGroup,
  getLinkUnit,
  measureAnchor,
} from './link-position.js';
import { getSplitters, getSplits } from './model.js';
import { getResizeHost, getSplitElement, measureSplit } from './session.js';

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
  const anchor = measureAnchor(host, order, index, space);
  return [{ order, index, ...anchor, node, before: pixels, space }, ...others];
}

/** True when every member is where the first one is, to the pixel. */
function isAligned(members: readonly Linked[], position: number): boolean {
  return members.every(
    (member) =>
      Math.abs(computePosition(member, member.before) - position) <
      (member.isPixels ? 1 : 1e-6),
  );
}

/** Moves one group to the position of its first member. */
async function syncGroup(
  host: WarDockManager,
  members: readonly Linked[],
): Promise<void> {
  const [lead] = members as [Linked];
  const position = computePosition(lead, lead.before);
  if (isAligned(members, position)) return;
  const allowed = computeLinkedPosition(members, position);
  if (allowed === null) {
    emitDisabled(host, lead.node, lead.index);
    return;
  }
  applyLinked(host, members, allowed);
  // The next group may share a split: it measures what is drawn now.
  await host.updateComplete;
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
    const key = getGroupKey(node, index);
    const members = done.has(key) ? [] : getMembers(host, order, index);
    if (!members.length) continue;
    done.add(key);
    await syncGroup(host, members);
  }
}

/** True for a splitter of a pixel group whose split stands still. */
function isPixelLeader(host: WarDockManager, order: number): boolean {
  const node = getSplits(getResizeHost(host).current)[order]!;
  const isCounted = (node.children ?? []).some(
    (_, index) =>
      !!getLinkGroup(node, index) &&
      getLinkUnit(host, getGroupKey(node, index)) === 'pixels',
  );
  // Only then is anything measured: most docks link nothing.
  if (!isCounted || isAnimating(getSplitElement(host, order))) return false;
  return measureSplit(host, order).space > 1;
}

/**
 * Keeps groups counted in pixels together after the splits change width: a
 * container resize, another splitter, or a new layout. Runs once per frame.
 */
export function createPixelSync(host: WarDockManager) {
  let frame = 0;
  const view = host.ownerDocument.defaultView;
  const run = (): void => {
    frame = 0;
    void syncLinked(host, (order) => isPixelLeader(host, order));
  };
  return {
    schedule(): void {
      frame ||= view?.requestAnimationFrame(run) ?? 0;
    },
    stop(): void {
      view?.cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
