import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getFloating } from '@warlockcode/warui-core/dock/floating';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitId, getSplitters, getSplits } from './model.js';
import {
  computeMove,
  computePosition,
  getGroupKey,
  getLinkGroup,
  measureAnchor,
  type Anchor,
} from './link-position.js';
import { computeSizes, getResizeHost, measureSplit } from './session.js';
import { applyPixels, getChild } from './units.js';
import { emitWarning } from './warn.js';

/** A splitter of a resize and the ones that move with it. */
export interface Link {
  index: number;
  /** How the position of the splitter the user holds is counted. */
  anchor: Anchor;
  members: Linked[];
}

type Member = Omit<Linked, 'order'>;

/** One splitter that moves with the one the user holds. */
export interface Linked extends Anchor {
  order: number;
  index: number;
  node: DockNode;
  before: number[];
  space: number;
}

/** The splits inside a collapsed child. */
function getHiddenSplits(layout: DockLayout | null): Set<DockNode> {
  const hidden = new Set<DockNode>();
  const walk = (node: DockNode, isHidden: boolean): void => {
    if (isHidden) hidden.add(node);
    node.children?.forEach((child, i) =>
      walk(child, isHidden || !!getChild(node, i).collapsed),
    );
  };
  if (layout)
    [layout.root, ...getFloating(layout).map((w) => w.root)].forEach((root) =>
      walk(root, false),
    );
  return hidden;
}

/** True when a splitter can move with its group: shown, both sides open. */
export function isFollowing(
  node: DockNode,
  index: number,
  hidden: ReadonlySet<DockNode>,
): boolean {
  return (
    !hidden.has(node) &&
    !getChild(node, index).collapsed &&
    !getChild(node, index + 1).collapsed
  );
}

/** The other splitters of its group, in splits of the same orientation. */
export function getLinked(
  host: WarDockManager,
  order: number,
  index: number,
): Linked[] {
  const { current } = getResizeHost(host);
  const splits = getSplits(current);
  const own = splits[order];
  const group = own && getLinkGroup(own, index);
  const hidden = getHiddenSplits(current);
  if (!group || !isFollowing(own, index, hidden)) return [];
  return getSplitters(current).flatMap((at) => {
    const node = splits[at.order]!;
    const isSelf = at.order === order && at.index === index;
    if (isSelf || getLinkGroup(node, at.index) !== group) return [];
    // A collapsed member is left alone until it is back.
    if (!isFollowing(node, at.index, hidden)) return [];
    if (node['orientation'] !== own['orientation']) {
      const text = `linkGroup "${group}" joins different orientations`;
      emitWarning(host, text, text, true);
      return [];
    }
    const { pixels, space } = measureSplit(host, at.order);
    const anchor = measureAnchor(host, at.order, at.index, space);
    return [{ ...at, ...anchor, node, before: pixels, space }];
  });
}

/**
 * The position every member of a group can take, the nearest to the one asked
 * for; null when their limits have none in common.
 */
export function computeLinkedPosition(
  members: readonly Member[],
  position: number,
): number | null {
  const reach = (member: Member, to: number): number =>
    computePosition(member, computeSizes(member, computeMove(member, to)));
  const result = members.reduce((to, member) => reach(member, to), position);
  const isShared = members.every(
    (member) =>
      Math.abs(reach(member, result) - result) <
      (member.isPixels ? 0.5 : 0.005),
  );
  return isShared ? result : null;
}

/** Says once per group that its limits have no position in common. */
export function emitDisabled(
  host: WarDockManager,
  node: DockNode,
  index: number,
): void {
  const text = 'the limits of linked splitters have nothing in common';
  emitWarning(host, getGroupKey(node, index), text, true);
}

/**
 * Holds new sizes of a split to what its linked splitters can follow, and moves
 * them there. Returns the sizes to write in the split itself.
 */
export function handleLinked(
  host: WarDockManager,
  resize: Omit<Member, keyof Anchor> & { order: number; links: Link[] },
  pixels: number[],
): number[] {
  let sizes = pixels;
  for (const { index, anchor, members } of resize.links) {
    const own = { ...resize, ...anchor, index };
    const position = computePosition(own, sizes);
    const allowed = computeLinkedPosition([own, ...members], position);
    if (allowed === null) {
      emitDisabled(host, resize.node, index);
      return resize.before;
    }
    if (Math.abs(allowed - position) > 1e-6)
      sizes = computeSizes(own, computeMove(own, allowed));
    applyLinked(host, members, allowed);
  }
  return sizes;
}

/** The linked groups a resize of one split moves. */
export function getLinks(
  host: WarDockManager,
  order: number,
  indexes: readonly number[],
): Link[] {
  return indexes.flatMap((index) => {
    const members = getLinked(host, order, index);
    if (!members.length) return [];
    const { space } = measureSplit(host, order);
    const anchor = measureAnchor(host, order, index, space);
    return [{ index, anchor, members }];
  });
}

/** Lights up every splitter of the group of the one hovered or focused. */
export function syncHighlight(host: WarDockManager, event: Event): void {
  const sash = event.composedPath()[0] as HTMLElement;
  const group = sash.dataset?.['link'];
  if (!group) return;
  const isOn = event.type === 'pointerover' || event.type === 'focusin';
  for (const other of host.renderRoot.querySelectorAll<HTMLElement>('.sash'))
    if (other.dataset['link'] === group)
      other.toggleAttribute('data-linked-active', isOn);
}

/** Moves the linked splitters of a layout to the same position. */
export function applyLinked(
  host: WarDockManager,
  linked: readonly Linked[],
  position: number,
): void {
  getResizeHost(host).edit((layout) => {
    const splits = getSplits(layout);
    for (const member of linked) {
      const sizes = computeSizes(member, computeMove(member, position));
      applyPixels(splits[member.order]!, sizes);
    }
    return layout;
  });
}

/** The ids of the splitters of a group, for event details. */
export function getLinkedIds(
  host: WarDockManager,
  linked: readonly Linked[],
): string[] {
  const splits = getSplits(getResizeHost(host).current);
  return linked.map(
    ({ order, index }) => `${getSplitId(splits[order]!, order)}:${index}`,
  );
}
