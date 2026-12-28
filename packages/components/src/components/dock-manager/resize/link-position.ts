import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitters, getSplits } from './model.js';
import { getResizeHost, getSplitElement } from './session.js';
import { emitWarning } from './warn.js';

/** How a linked group counts the position of its splitters. */
export type LinkUnit = 'percent' | 'pixels';

interface LinkOptions {
  linkGroup?: string;
  linkUnit?: LinkUnit;
}

/** How the position of one splitter is counted. */
export interface Anchor {
  /** True when the position is in pixels from the start of the split. */
  isPixels: boolean;
  /** The pixels the splitters before it take. */
  lead: number;
}

/** What a splitter says about its link. */
function getOptions(node: DockNode, index: number): LinkOptions {
  const list = node['splitters'] as LinkOptions[] | undefined;
  return list?.[index] ?? {};
}

/** The link group a splitter names, if any. */
export function getLinkGroup(
  node: DockNode,
  index: number,
): string | undefined {
  return getOptions(node, index).linkGroup;
}

/** What tells one group apart: its name and the way its splitters move. */
export function getGroupKey(node: DockNode, index: number): string {
  return `${getLinkGroup(node, index)} ${String(node['orientation'])}`;
}

/**
 * The unit of a group: the `linkUnit` of its first splitter, in layout order,
 * that sets one; percent when none does. Another value elsewhere warns once.
 */
export function getLinkUnit(host: WarDockManager, key: string): LinkUnit {
  const { current } = getResizeHost(host);
  const splits = getSplits(current);
  const asked = getSplitters(current).flatMap(({ order, index }) => {
    const node = splits[order]!;
    if (getGroupKey(node, index) !== key) return [];
    return getOptions(node, index).linkUnit ?? [];
  });
  const unit = asked[0] === 'pixels' ? 'pixels' : 'percent';
  if (asked.some((other) => other !== asked[0])) {
    const text = `linkGroup "${key.split(' ')[0]}" mixes units; ${unit} is used`;
    emitWarning(host, text, text, true);
  }
  return unit;
}

/** The thickness of the splitters before this one in its split. */
function measureLead(
  host: WarDockManager,
  order: number,
  index: number,
): number {
  const split = getSplitElement(host, order);
  const side = split?.dataset['orientation'] === 'vertical';
  return Array.from(split?.children ?? [])
    .filter((child) => child.classList.contains('sash'))
    .slice(0, index)
    .reduce((sum, sash) => {
      const rect = sash.getBoundingClientRect();
      return sum + (side ? rect.height : rect.width);
    }, 0);
}

/**
 * How to count the position of one splitter of a split with `space` pixels.
 * A split that is not laid out has no pixels, so it counts in percent.
 */
export function measureAnchor(
  host: WarDockManager,
  order: number,
  index: number,
  space: number,
): Anchor {
  const node = getSplits(getResizeHost(host).current)[order]!;
  const isPixels =
    space > 1 && getLinkUnit(host, getGroupKey(node, index)) === 'pixels';
  return { isPixels, lead: isPixels ? measureLead(host, order, index) : 0 };
}

/** Where a splitter is: a share of its split, or pixels from its start. */
export function computePosition(
  member: Anchor & { index: number; space: number },
  pixels: number[],
): number {
  const before = pixels
    .slice(0, member.index + 1)
    .reduce((sum, size) => sum + size, 0);
  return member.isPixels ? before + member.lead : before / member.space;
}

/** The pixels that move a splitter of this split to a position. */
export function computeMove(
  member: Anchor & { index: number; space: number; before: number[] },
  position: number,
): number {
  const offset = position - computePosition(member, member.before);
  return member.isPixels ? offset : offset * member.space;
}
