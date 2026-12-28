import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getShares, getSplits } from './model.js';
import { parseRequest } from './request.js';
import { applyPixels, getChild, getUnits } from './units.js';

/** The saved sizes of the panes of a dock, by node id. */
export interface DockSizes {
  version: 1;
  panes: Record<string, { size: number | string; collapsed?: true }>;
}

export interface RestoreOptions {
  /** Refuse a state that names a pane the layout does not have. */
  strict?: boolean;
}

type Entry = DockSizes['panes'][string];

/** The sizes and collapsed panes of every split. */
export function getSavedSizes(layout: DockLayout | null): DockSizes {
  // No prototype: a pane may be called `constructor`.
  const panes = Object.create(null) as DockSizes['panes'];
  for (const node of getSplits(layout)) {
    const units = getUnits(node);
    node.children?.forEach((child, i) => {
      if (!child.id || Object.hasOwn(panes, child.id)) return;
      panes[child.id] = {
        size: units[i]!,
        ...(getChild(node, i).collapsed ? { collapsed: true as const } : {}),
      };
    });
  }
  return { version: 1, panes };
}

/** True for a size that can be written: a share, `'px'` or `'%'`. */
function isEntry(entry: unknown): entry is Entry {
  const size = (entry as Entry | null)?.size;
  return typeof size === 'number'
    ? Number.isFinite(size) && size >= 0
    : typeof size === 'string' && /^\d+(\.\d+)?(px|%)$/.test(size);
}

/** The text or object of a saved state as an object, when it is one. */
function parseState(state: unknown): unknown {
  if (typeof state !== 'string') return state;
  try {
    return JSON.parse(state) as unknown;
  } catch {
    throw new SyntaxError('restoreSizes: the text is not JSON');
  }
}

/**
 * Reads a saved state. Entries that cannot be read are left out with a warning,
 * or refused when `strict`.
 */
export function parseSavedSizes(
  state: unknown,
  options: RestoreOptions = {},
): DockSizes {
  const value = parseState(state) as DockSizes | null;
  const given: unknown = value?.panes;
  const isMap = !!given && typeof given === 'object' && !Array.isArray(given);
  if (value?.version !== 1 || !isMap)
    throw new TypeError('restoreSizes: not a saved state of version 1');
  const panes = Object.create(null) as DockSizes['panes'];
  const broken: string[] = [];
  for (const [id, entry] of Object.entries(value.panes))
    if (isEntry(entry)) panes[id] = entry;
    else broken.push(id);
  if (broken.length) {
    const text = `restoreSizes: no size for "${broken.join('", "')}"`;
    if (options.strict) throw new RangeError(text);
    console.warn(`war-dock-manager: ${text}`);
  }
  return { version: 1, panes };
}

/**
 * Writes the saved sizes of one split into it, inside today's limits. Returns
 * true when the split has a saved pane.
 */
export function applySavedSizes(
  node: DockNode,
  saved: DockSizes,
  space: number,
): boolean {
  const units = getUnits(node);
  let isFound = false;
  node.children?.forEach((child, i) => {
    const has = !!child.id && Object.hasOwn(saved.panes, child.id);
    if (!has) return;
    const entry = saved.panes[child.id!]!;
    isFound = true;
    units[i] = entry.size;
    const options = child as unknown as { collapsed?: boolean };
    if (entry.collapsed === true) options.collapsed = true;
    else delete options.collapsed;
  });
  if (!isFound) return false;
  const old = getShares(node);
  // A pixel pane keeps its old share for the day it is no longer in pixels.
  const shares = units.map((unit, i) =>
    typeof unit === 'number' ? unit : old[i]!,
  );
  node['sizes'] = shares.some((share) => share > 0) ? shares : old;
  node.children?.forEach((child, i) => {
    const unit = units[i];
    const options = child as unknown as { size?: number | string };
    if (typeof unit === 'string') options.size = unit;
  });
  const pixels = space > 1 ? parseRequest(node, units, space) : null;
  if (pixels) applyPixels(node, pixels);
  return true;
}

/** The ids of a saved state that the layout does not have. */
export function getUnknownIds(
  layout: DockLayout | null,
  saved: DockSizes,
): string[] {
  const known = getSavedSizes(layout).panes;
  return Object.keys(saved.panes).filter((id) => !Object.hasOwn(known, id));
}
