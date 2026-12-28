import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getFloating } from '@warlockcode/warui-core/dock/floating';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitId, getSplitters, getSplits } from './model.js';
import { computeSizes, getResizeHost, measureSplit } from './session.js';
import { applyPixels, getChild } from './units.js';
import { emitWarning } from './warn.js';

/** A splitter of a resize and the ones that move with it. */
export interface Link {
  index: number;
  members: Linked[];
}

type Member = Omit<Linked, 'order'>;

/** One splitter that moves with the one the user holds. */
export interface Linked {
  order: number;
  index: number;
  node: DockNode;
  before: number[];
  space: number;
}

/** The link group a splitter names, if any. */
export function getLinkGroup(
  node: DockNode,
  index: number,
): string | undefined {
  const list = node['splitters'] as { linkGroup?: string }[] | undefined;
  return list?.[index]?.linkGroup;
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
    return [{ ...at, node, before: pixels, space }];
  });
}

/** Where a splitter is, as a share of its split. */
export function computeShare(
  pixels: number[],
  index: number,
  space: number,
): number {
  return (
    pixels.slice(0, index + 1).reduce((sum, size) => sum + size, 0) / space
  );
}

/**
 * The share of its split every member of a group can take, the nearest to the
 * one asked for; null when their limits have no position in common.
 */
export function computeLinkedShare(
  members: readonly Member[],
  share: number,
): number | null {
  const reach = (member: Member, to: number): number => {
    const { before, index, space } = member;
    const start = computeShare(before, index, space);
    const sizes = computeSizes(member, (to - start) * space);
    return computeShare(sizes, index, space);
  };
  const result = members.reduce((to, member) => reach(member, to), share);
  const isShared = members.every(
    (member) => Math.abs(reach(member, result) - result) < 0.005,
  );
  return isShared ? result : null;
}

/**
 * Holds new sizes of a split to what its linked splitters can follow, and moves
 * them there. Returns the sizes to write in the split itself.
 */
export function handleLinked(
  host: WarDockManager,
  resize: Linked & { links: Link[] },
  pixels: number[],
): number[] {
  let sizes = pixels;
  for (const { index, members } of resize.links) {
    const own = { ...resize, index };
    const share = computeShare(sizes, index, resize.space);
    const allowed = computeLinkedShare([own, ...members], share);
    if (allowed === null) {
      const text = 'the limits of linked splitters have nothing in common';
      emitWarning(host, `${resize.order} ${index}`, text, true);
      return resize.before;
    }
    if (Math.abs(allowed - share) > 1e-6) {
      const start = computeShare(resize.before, index, resize.space);
      sizes = computeSizes(own, (allowed - start) * resize.space);
    }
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
  return indexes
    .map((index) => ({ index, members: getLinked(host, order, index) }))
    .filter(({ members }) => members.length);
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
/** Moves the linked splitters of a layout to the same share. */
export function applyLinked(
  host: WarDockManager,
  linked: readonly Linked[],
  share: number,
): void {
  getResizeHost(host).edit((layout) => {
    const splits = getSplits(layout);
    for (const member of linked) {
      const { order, index, before, space } = member;
      const node = splits[order]!;
      const start = computeShare(before, index, space);
      applyPixels(node, computeSizes(member, (share - start) * space));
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
