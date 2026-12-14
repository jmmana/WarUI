/** Tab groups and tab strip model (DOCK-A03, issue #291). Pure functions. */
import type { DockNode, DockPane } from './document-area.js';
import type { DockLayout } from './layout.js';
import { clone, getGroup } from './tree.js';

function group(layout: DockLayout, id: string): DockNode {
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

// ---------------------------------------------------------- activation history

export function createActivationHistory(options: { limit?: number } = {}) {
  const limit = options.limit ?? 20;
  let list: string[] = [];
  return {
    activate(id: string): void {
      list = [id, ...list.filter((x) => x !== id)].slice(0, limit);
    },
    remove(id: string): void {
      list = list.filter((x) => x !== id);
    },
    /** Pane to activate after `closedId` closed: last used still open, else a neighbour. */
    nextAfterClose(
      closedId: string,
      open: string[],
      mode: 'history' | 'adjacent' = 'history',
    ): string | null {
      if (mode === 'history') {
        const hit = list.find((x) => x !== closedId && open.includes(x));
        if (hit) return hit;
      }
      const at = open.indexOf(closedId);
      const rest = open.filter((x) => x !== closedId);
      return (at >= 0 ? (rest[at] ?? rest[at - 1]) : rest[0]) ?? null;
    },
    entries: (): string[] => [...list],
    clearHistory(): void {
      list = [];
    },
  };
}

/** Ctrl+Tab style most-recently-used switcher. */
export function createMruSwitcher(initial: string[]) {
  let order = [...initial];
  let cursor = 0;
  let open = false;
  return {
    open(): void {
      open = true;
      cursor = 0;
    },
    next(): string {
      if (!open) this.open();
      cursor = (cursor + 1) % order.length;
      return order[cursor] as string;
    },
    prev(): string {
      if (!open) this.open();
      cursor = (cursor - 1 + order.length) % order.length;
      return order[cursor] as string;
    },
    /** Commits the highlighted tab and moves it to the front. */
    commit(): string {
      const id = order[cursor] as string;
      order = [id, ...order.filter((x) => x !== id)];
      open = false;
      cursor = 0;
      return id;
    },
    cancel(): void {
      open = false;
      cursor = 0;
    },
    order: (): string[] => [...order],
  };
}

export interface ActivationEvent {
  paneId: string;
  previousPaneId: string | null;
  defaultPrevented: boolean;
  preventDefault(): void;
  waitUntil(promise: Promise<void>): void;
}

/** Activation with cancelable before-event and waitUntil. */
export async function activatePaneCancelable(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  before?: (event: ActivationEvent) => void,
): Promise<{ layout: DockLayout; activated: boolean }> {
  const g = group(layout, groupId);
  const waits: Promise<void>[] = [];
  const event: ActivationEvent = {
    paneId,
    previousPaneId: g.activePaneId ?? null,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    waitUntil(p) {
      waits.push(p);
    },
  };
  before?.(event);
  await Promise.all(waits);
  if (event.defaultPrevented || !g.panes?.some((p) => p.id === paneId))
    return { layout, activated: false };
  const out = clone(layout);
  group(out, groupId).activePaneId = paneId;
  return { layout: out, activated: true };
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
