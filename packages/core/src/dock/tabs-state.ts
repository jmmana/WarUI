import type { DockLayout } from './layout.js';
import type { DockNode, DockPane } from './document-area.js';
import { getGroup, clone } from './tree.js';

export function group(layout: DockLayout, id: string): DockNode {
  const g = getGroup(layout, id);
  if (!g?.panes) throw new Error(`Unknown tab group: ${id}`);
  return g;
}


export function formatBadge(
  value: number | string,
  options: { max?: number } = {},
): string {
  if (
    typeof value === 'number' &&
    options.max !== undefined &&
    value > options.max
  )
    return `${options.max}+`;
  return String(value);
}


export function setPaneBadge(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  badge: { value: number | string; variant?: string; max?: number } | null,
): DockLayout {
  const out = clone(layout);
  const pane = group(out, groupId).panes?.find((p) => p.id === paneId);
  if (!pane) throw new Error(`Unknown pane: ${paneId}`);
  if (badge === null) delete pane['badge'];
  else pane['badge'] = badge;
  return out;
}


export function setPaneDirty(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  dirty: boolean,
): DockLayout {
  const out = clone(layout);
  const pane = group(out, groupId).panes?.find((p) => p.id === paneId);
  if (!pane) throw new Error(`Unknown pane: ${paneId}`);
  pane['dirty'] = dirty;
  return out;
}


export interface TabState {
  order: string[];
  active: string | null;
  pinned: string[];
  dirty?: string[];
}


export function getTabState(
  layout: DockLayout,
  groupId: string,
  options: { include?: 'dirty'[] } = {},
): TabState {
  const g = group(layout, groupId);
  const panes = g.panes as DockPane[];
  const state: TabState = {
    order: panes.map((p) => p.id),
    active: g.activePaneId ?? null,
    pinned: panes.filter((p) => p['pinned'] === true).map((p) => p.id),
  };
  if (options.include?.includes('dirty'))
    state.dirty = panes.filter((p) => p['dirty'] === true).map((p) => p.id);
  return state;
}


/** Applies saved tab order/active/pinned; unknown ids are ignored, new panes keep their place at the end. */
export function setTabState(
  layout: DockLayout,
  groupId: string,
  state: TabState,
): DockLayout {
  const out = clone(layout);
  const g = group(out, groupId);
  const panes = g.panes as DockPane[];
  const byId = new Map(panes.map((p) => [p.id, p]));
  const ordered = state.order.flatMap((id) =>
    byId.has(id) ? [byId.get(id) as DockPane] : [],
  );
  const rest = panes.filter((p) => !state.order.includes(p.id));
  g.panes = [...ordered, ...rest];
  g.panes.forEach((p) => {
    if (state.pinned.includes(p.id)) p['pinned'] = true;
    else delete p['pinned'];
  });
  g.activePaneId =
    state.active && byId.has(state.active)
      ? state.active
      : (g.panes[0]?.id ?? null);
  return out;
}
