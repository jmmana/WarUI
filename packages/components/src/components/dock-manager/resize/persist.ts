import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getShares, getSplits } from './model.js';
import { applyPixels, getChild, getUnits, parseRequest } from './units.js';

/** The saved sizes of the panes of a dock, by node id. */
export interface DockSizes {
  version: 1;
  panes: Record<string, { size: number | string; collapsed?: true }>;
}

export interface RestoreOptions {
  /** Refuse a state that names a pane the layout does not have. */
  strict?: boolean;
}

/** The sizes and collapsed panes of every split. */
export function getSavedSizes(layout: DockLayout | null): DockSizes {
  const panes: DockSizes['panes'] = {};
  for (const node of getSplits(layout)) {
    const units = getUnits(node);
    node.children?.forEach((child, i) => {
      if (!child.id || panes[child.id]) return;
      panes[child.id] = {
        size: units[i]!,
        ...(getChild(node, i).collapsed ? { collapsed: true as const } : {}),
      };
    });
  }
  return { version: 1, panes };
}

/** Reads a saved state, given as an object or as its JSON text. */
export function parseSavedSizes(state: unknown): DockSizes {
  const value = (
    typeof state === 'string' ? JSON.parse(state) : state
  ) as DockSizes | null;
  if (value?.version !== 1 || typeof value.panes !== 'object')
    throw new TypeError('restoreSizes: not a saved state of version 1');
  return value;
}

/** Writes the saved sizes of one split into it, inside today's limits. */
export function applySavedSizes(
  node: DockNode,
  saved: DockSizes,
  space: number,
): void {
  const units = getUnits(node);
  let isFound = false;
  node.children?.forEach((child, i) => {
    const entry = child.id ? saved.panes[child.id] : undefined;
    if (!entry) return;
    isFound = true;
    units[i] = entry.size;
    const options = child as unknown as { collapsed?: boolean };
    if (entry.collapsed) options.collapsed = true;
    else delete options.collapsed;
  });
  if (!isFound) return;
  const old = getShares(node);
  // A pixel pane keeps its old share for the day it is no longer in pixels.
  const shares = units.map((unit, i) =>
    typeof unit === 'number' ? unit : old[i]!,
  );
  node['sizes'] = shares;
  node.children?.forEach((child, i) => {
    const unit = units[i];
    const options = child as unknown as { size?: number | string };
    if (typeof unit === 'string') options.size = unit;
  });
  const pixels = space > 1 ? parseRequest(node, units, space) : null;
  const isAnyCollapsed = shares.some((_, i) => getChild(node, i).collapsed);
  if (pixels && !isAnyCollapsed) applyPixels(node, pixels);
}

/** The ids of a saved state that the layout does not have. */
export function getUnknownIds(
  layout: DockLayout | null,
  saved: DockSizes,
): string[] {
  const known = new Set(Object.keys(getSavedSizes(layout).panes));
  return Object.keys(saved.panes).filter((id) => !known.has(id));
}
