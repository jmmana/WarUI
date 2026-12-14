/** Floating windows in the layout model (DOCK-A01-F05, #288). */
import type { DockNode } from './document-area.js';
import { DockLayoutError } from './document-area.js';
import type { DockLayout } from './layout.js';
import { clone, detachPane, findPane, getGroup } from './tree.js';

export interface FloatBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FloatingWindow {
  id: string;
  bounds: FloatBounds;
  zIndex: number;
  root: DockNode;
}

export interface DockTarget {
  groupId: string;
  index?: number;
}

export function getFloating(layout: DockLayout): FloatingWindow[] {
  return Array.isArray(layout['floating'])
    ? (layout['floating'] as FloatingWindow[])
    : [];
}

function withFloating(layout: DockLayout, list: FloatingWindow[]): DockLayout {
  const next = { ...layout };
  if (list.length === 0) delete next['floating'];
  else next['floating'] = list;
  return next;
}

/** Moves a pane out of the tree into a new floating window on top. */
export function floatPane(
  layout: DockLayout,
  paneId: string,
  bounds: FloatBounds,
): DockLayout {
  const detached = detachPane(layout, paneId);
  if (!detached) throw new DockLayoutError(`Unknown pane: ${paneId}`);
  if (bounds.width <= 0 || bounds.height <= 0) {
    throw new DockLayoutError('Floating bounds need a positive size');
  }
  const list = clone(getFloating(detached.layout));
  const top = Math.max(0, ...list.map((w) => w.zIndex));
  list.push({
    id: `float-${paneId}`,
    bounds: { ...bounds },
    zIndex: top + 1,
    root: {
      type: 'tabs',
      id: `float-${paneId}-group`,
      activePaneId: paneId,
      panes: [detached.pane],
    },
  });
  return withFloating(detached.layout, list);
}

/** Docks a pane (typically from a floating window) into a target group. */
export function dockPane(
  layout: DockLayout,
  paneId: string,
  target: DockTarget,
): DockLayout {
  if (!getGroup(layout, target.groupId)?.panes) {
    throw new DockLayoutError(`Unknown target group: ${target.groupId}`);
  }
  const detached = detachPane(layout, paneId);
  if (!detached) throw new DockLayoutError(`Unknown pane: ${paneId}`);
  const group = getGroup(detached.layout, target.groupId);
  if (!group?.panes) throw new DockLayoutError('Target group vanished');
  const index = Math.min(
    target.index ?? group.panes.length,
    group.panes.length,
  );
  group.panes.splice(index, 0, detached.pane);
  group.activePaneId = paneId;
  const list = getFloating(detached.layout).filter(
    (w) => (w.root.panes?.length ?? 0) > 0,
  );
  return withFloating(detached.layout, list);
}

/** Raises a floating window above all others. No-op when already on top. */
export function bringToFront(layout: DockLayout, windowId: string): DockLayout {
  const list = getFloating(layout);
  const win = list.find((w) => w.id === windowId);
  if (!win) throw new DockLayoutError(`Unknown window: ${windowId}`);
  const top = Math.max(...list.map((w) => w.zIndex));
  if (win.zIndex === top && list.filter((w) => w.zIndex === top).length === 1) {
    return layout;
  }
  return withFloating(
    layout,
    list.map((w) => (w.id === windowId ? { ...w, zIndex: top + 1 } : w)),
  );
}

export function isFloating(layout: DockLayout, paneId: string): boolean {
  const hit = findPane(layout, paneId);
  return !!hit && getFloating(layout).some((w) => w.root.id === hit.group.id);
}
