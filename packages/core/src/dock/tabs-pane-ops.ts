import type { DockLayout } from './layout.js';
import type { DockPane } from './document-area.js';
import { clone } from './tree.js';
import { group } from './tabs-state.js';

export interface CloseResult {
  layout: DockLayout;
  closed: boolean;
  reason?: 'dirty' | 'not-closable' | 'vetoed';
}


/** Closes a pane honouring closable, dirty and a before-close guard. */
export function closePaneGuarded(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  options: {
    confirmDirty?: (pane: DockPane) => boolean;
    beforeClose?: (pane: DockPane) => boolean;
  } = {},
): CloseResult {
  const out = clone(layout);
  const g = group(out, groupId);
  const index = g.panes?.findIndex((p) => p.id === paneId) ?? -1;
  const pane = g.panes?.[index];
  if (!pane || !g.panes) throw new Error(`Unknown pane: ${paneId}`);
  if (pane['closable'] === false)
    return { layout, closed: false, reason: 'not-closable' };
  if (pane['dirty'] === true && !(options.confirmDirty?.(pane) ?? false))
    return { layout, closed: false, reason: 'dirty' };
  if (options.beforeClose && !options.beforeClose(pane))
    return { layout, closed: false, reason: 'vetoed' };
  g.panes.splice(index, 1);
  if (g.activePaneId === paneId)
    g.activePaneId = (g.panes[index] ?? g.panes[index - 1])?.id ?? null;
  return { layout: out, closed: true };
}


/** Pins a pane and moves it to the end of the pinned block; unpin moves it just after. */
export function setPanePinned(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  pinned: boolean,
): DockLayout {
  const out = clone(layout);
  const g = group(out, groupId);
  const panes = g.panes as DockPane[];
  const from = panes.findIndex((p) => p.id === paneId);
  const pane = panes[from];
  if (!pane) throw new Error(`Unknown pane: ${paneId}`);
  panes.splice(from, 1);
  pane['pinned'] = pinned;
  const pinnedCount = panes.filter((p) => p['pinned'] === true).length;
  panes.splice(pinnedCount, 0, pane);
  return out;
}


/** Moves a pane while keeping pinned tabs before unpinned ones. */
export function reorderPane(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  toIndex: number,
): DockLayout {
  const out = clone(layout);
  const panes = group(out, groupId).panes as DockPane[];
  const from = panes.findIndex((p) => p.id === paneId);
  const pane = panes[from];
  if (!pane) throw new Error(`Unknown pane: ${paneId}`);
  panes.splice(from, 1);
  const pinnedCount = panes.filter((p) => p['pinned'] === true).length;
  const bounded =
    pane['pinned'] === true
      ? Math.min(toIndex, pinnedCount)
      : Math.max(toIndex, pinnedCount);
  panes.splice(Math.min(Math.max(0, bounded), panes.length), 0, pane);
  return out;
}


export type CloseScope = 'others' | 'right' | 'left' | 'all' | 'saved';


/** Context-menu close actions. Pinned and non-closable tabs are kept. */
export function closePanes(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  scope: CloseScope,
): DockLayout {
  const out = clone(layout);
  const g = group(out, groupId);
  const panes = g.panes as DockPane[];
  const at = panes.findIndex((p) => p.id === paneId);
  g.panes = panes.filter((p, i) => {
    if (p['pinned'] === true || p['closable'] === false) return true;
    if (scope === 'others') return i === at;
    if (scope === 'right') return i <= at;
    if (scope === 'left') return i >= at;
    if (scope === 'saved') return p['dirty'] === true;
    return false;
  });
  if (!g.panes.some((p) => p.id === g.activePaneId))
    g.activePaneId =
      g.panes.find((p) => p.id === paneId)?.id ?? g.panes[0]?.id ?? null;
  return out;
}


export function contextMenuItems(
  layout: DockLayout,
  groupId: string,
  paneId: string,
): { id: string; label: string; enabled: boolean }[] {
  const panes = group(layout, groupId).panes as DockPane[];
  const at = panes.findIndex((p) => p.id === paneId);
  const closable = (p: DockPane): boolean =>
    p['closable'] !== false && p['pinned'] !== true;
  const pane = panes[at] as DockPane;
  return [
    { id: 'close', label: 'Close', enabled: closable(pane) },
    {
      id: 'closeOthers',
      label: 'Close others',
      enabled: panes.some((p, i) => i !== at && closable(p)),
    },
    {
      id: 'closeRight',
      label: 'Close to the right',
      enabled: panes.slice(at + 1).some(closable),
    },
    { id: 'closeAll', label: 'Close all', enabled: panes.some(closable) },
    {
      id: pane['pinned'] === true ? 'unpin' : 'pin',
      label: pane['pinned'] === true ? 'Unpin' : 'Pin',
      enabled: true,
    },
  ];
}
