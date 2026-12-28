import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';
import { syncLinked } from './link-sync.js';
import { getSplitId, getSplits, getSplitters } from './model.js';
import {
  getCells,
  getResizeHost,
  getSashes,
  getSplitElement,
  measureSplit,
  type ResizeSource,
} from './session.js';
import { getChild, type SplitChild } from './units.js';

/** The child a splitter collapses, or null when neither can collapse. */
export function getTarget(node: DockNode, index: number): number | null {
  const list = node['splitters'] as { collapseTarget?: string }[] | undefined;
  const side = list?.[index]?.collapseTarget;
  const wanted =
    side === 'before'
      ? [index]
      : side === 'after'
        ? [index + 1]
        : [index, index + 1];
  return wanted.find((i) => getChild(node, i).collapsible) ?? null;
}

/** Where a child with this node id sits. */
export function getPane(
  host: WarDockManager,
  nodeId: string,
): { order: number; index: number } | null {
  const splits = getSplits(getResizeHost(host).current);
  for (const [order, node] of splits.entries()) {
    const index = node.children?.findIndex((c) => c.id === nodeId) ?? -1;
    if (index >= 0) return { order, index };
  }
  return null;
}

/** True when the focus is in the pane, slotted content included. */
function isFocusInside(
  host: WarDockManager,
  order: number,
  index: number,
): boolean {
  const cell = getCells(getSplitElement(host, order))[index];
  let active: Element | null = host.ownerDocument.activeElement;
  if (active === host) return !!cell?.contains(host.shadowRoot!.activeElement);
  while (active && active.parentElement !== host) active = active.parentElement;
  // By name: the pane's slot is the one that shows this child of the dock.
  const slots = Array.from(cell?.querySelectorAll('slot') ?? []);
  return !!active && slots.some((slot) => slot.name === active.slot);
}

/** Gives the focus to the splitter beside a pane that was collapsed. */
function setSplitterFocus(
  host: WarDockManager,
  order: number,
  index: number,
): void {
  const at = getSplitters(getResizeHost(host).current).findIndex(
    (splitter) =>
      splitter.order === order &&
      (splitter.index === index || splitter.index === index - 1),
  );
  getSashes(host)[at]?.focus();
}

/** Moves the linked splitters of what was just shown to their group. */
async function syncExpanded(
  host: WarDockManager,
  order: number,
  index: number,
): Promise<void> {
  const splits = getSplits(getResizeHost(host).current);
  const inside = new Set<DockNode>([splits[order]!]);
  const walk = (node: DockNode): void => {
    inside.add(node);
    node.children?.forEach(walk);
  };
  const shown = splits[order]?.children?.[index];
  if (shown) walk(shown);
  await syncLinked(host, (at) => !inside.has(splits[at]!));
}

/**
 * Collapses or expands one child of a split. `war-before-collapse` or
 * `war-before-expand` may refuse it. Resolves with true when it changed.
 */
export async function toggleCollapsed(
  host: WarDockManager,
  order: number,
  index: number,
  collapsed: boolean,
  source: ResizeSource,
): Promise<boolean> {
  const node = getSplits(getResizeHost(host).current)[order];
  const child = node && getChild(node, index);
  if (!node || !child?.collapsible || !!child.collapsed === collapsed)
    return false;
  const name = collapsed ? 'collapse' : 'expand';
  const detail = {
    splitId: getSplitId(node, order),
    index,
    nodeId: node.children?.[index]?.id,
    source,
    pixelsBefore: measureSplit(host, order).pixels,
  };
  const emit = (type: string, more = {}): boolean =>
    host.dispatchEvent(
      new CustomEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: type.startsWith('war-before'),
        detail: { ...detail, ...more },
      }),
    );
  if (!emit(`war-before-${name}`)) return false;
  const lost = collapsed && isFocusInside(host, order, index);
  getResizeHost(host).edit((layout) => {
    const options = getSplits(layout)[order]?.children?.[index] as unknown as
      SplitChild | undefined;
    if (options && collapsed) options.collapsed = true;
    else delete options?.collapsed;
    return layout;
  });
  await host.updateComplete;
  // A pane that comes back takes the position its linked splitters have. A
  // drag that expands it moves the group itself.
  if (!collapsed && source !== 'pointer')
    await syncExpanded(host, order, index);
  if (lost) setSplitterFocus(host, order, index);
  emit(`war-${name}`, { pixelsAfter: measureSplit(host, order).pixels });
  return true;
}
