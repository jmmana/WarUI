import { readStored, storageKey, writeStored } from '../../features/shared/persistence.js';
import { flatten, mergeConfig, parseState, sanitizeItems, type WarSidebarItem, type WarSidebarState } from './sidebar-model.js';
import type { WarSidebarToggleDetail, WarSidebarChangeDetail, WarSidebarSnapshot, UiState } from './sidebar-types.js';
import { HISTORY } from './sidebar-constants.js';
import type { SidebarHost } from './sidebar-host.js';
import type { WarSidebar } from './war-sidebar.js';

/** Executes put for WarSidebar. */
export function put<K extends keyof UiState>(host: SidebarHost, key: K, value: UiState[K]): void {
  if (host.ui[key] === value) return;
  host.ui[key] = value;
  host.requestUpdate();
}

/** Computes storageKey for WarSidebar. */
export function getStorageKey(host: SidebarHost): string {
  return storageKey('war-sidebar', host.persistKey, host.workspace);
}

/** Executes load for WarSidebar. */
export function load(host: SidebarHost): void {
  if (!host.persistKey) return;
  const text = readStored(
    host.ownerDocument.defaultView?.localStorage,
    host.storageKey,
  );
  const state = parseState(text);
  host.saved = host.configVersion
    ? mergeConfig(sanitizeItems(host.items ?? []), state, host.configVersion)
    : state;
  if (host.saved.collapsed !== undefined)
    host.collapsed = host.saved.collapsed;
  if (host.saved.pinned !== undefined) host.pinned = host.saved.pinned;
  if (host.saved.width) host.width = host.saved.width;
  if (host.saved.expanded && !host.controlled)
    host.expanded = host.saved.expanded;
}

/** Executes save for WarSidebar. */
export function save(host: SidebarHost, patch: WarSidebarState): void {
  host.saved = { ...host.saved, ...patch };
  host.requestUpdate();
  if (!host.persistKey) return;
  // Storage can be full or blocked; the choice then lasts for host visit.
  writeStored(
    host.ownerDocument.defaultView?.localStorage,
    host.storageKey,
    JSON.stringify(host.saved),
  );
}

/** Executes edit for WarSidebar. */
export function edit(host: SidebarHost, patch: WarSidebarState, id: string, action: string): void {
  host.history = [...host.history, host.saved].slice(-HISTORY);
  host.save(patch);
  host.change('change', id, { action });
}

/** Executes undo for WarSidebar. */
export function undo(host: SidebarHost): boolean {
  const previous = host.history.pop();
  if (!previous) return false;
  host.saved = {};
  host.save(previous);
  host.change('change', '', { action: 'undo', programmatic: true });
  return true;
}

/** Executes reset for WarSidebar. */
export function reset(host: SidebarHost): void {
  host.saved = {};
  host.history = [];
  host.expanded = [];
  host.width = 0;
  host.save({});
  host.change('change', '', { action: 'reset', programmatic: true });
}

/** Executes change for WarSidebar. */
export function change(host: SidebarHost, name: string, id: string, extra: Partial<WarSidebarChangeDetail> = {},): void {
  const detail = { id, programmatic: false, ...extra };
  host.log = [...host.log, `${name}:${extra.action ?? id}`].slice(-50);
  host.emit<WarSidebarChangeDetail>(name, detail);
}

/** Executes fail for WarSidebar. */
export function fail(host: SidebarHost, action: string, error: unknown): void {
  host.change('error', '', {
    action,
    value: error instanceof Error ? error.message : 'Unknown error',
  });
}

/** Executes notify for WarSidebar. */
export function notify(host: SidebarHost): void {
  host.log = [...host.log, 'toggle:'].slice(-50);
  host.emit<WarSidebarToggleDetail>('toggle', {
    open: host.open,
    collapsed: host.collapsed,
  });
}

/** Executes say for WarSidebar. */
export function say(host: SidebarHost, message: string): void {
  if (host.announce !== 'off') host.put('announcement', message);
}

/** Executes loadInto for WarSidebar. */
export async function loadInto(host: SidebarHost, item: WarSidebarItem): Promise<void> {
  if (!host.loadChildren || host.pending.has(item.id)) return;
  host.pending.add(item.id);
  host.failed.delete(item.id);
  host.requestUpdate();
  try {
    host.lazy.set(item.id, await host.loadChildren(item));
  } catch (error) {
    host.failed.add(item.id);
    host.fail('load-children', error);
  }
  host.pending.delete(item.id);
  host.requestUpdate();
}

/** Executes describe for WarSidebar. */
export function describe(host: SidebarHost): string {
  const all = flatten(host.tree).filter((item) => !item.type);
  const current = all.find((item) => host.isCurrent(item));
  return [
    host.text('sidebarCount', { count: all.length }),
    all
      .map((item) => {
        const badge = host.badge(item);
        return badge ? `${host.name(item)} (${badge})` : host.name(item);
      })
      .join(', '),
    current ? `→ ${host.name(current)}` : '',
    host.collapsed ? host.text('sidebarCollapsed') : '',
  ]
    .filter(Boolean)
    .join('. ');
}

/** Executes describeChanges for WarSidebar. */
export function describeChanges(host: SidebarHost): string {
  return host.changes;
}

/** Executes diff for WarSidebar. */
export function diff(host: SidebarHost, before: WarSidebarItem[], after: WarSidebarItem[]): string {
  const index = (list: WarSidebarItem[]) =>
    new Map(
      flatten(list)
        .filter((item) => !item.type)
        .map((item) => [item.id, item]),
    );
  const old = index(before);
  const next = index(after);
  const names = (list: WarSidebarItem[]) =>
    list.map((item) => host.name(item)).join(', ');
  const parts: [string, WarSidebarItem[]][] = [
    ['sidebarAdded', [...next.values()].filter((item) => !old.has(item.id))],
    [
      'sidebarRemoved',
      [...old.values()].filter((item) => !next.has(item.id)),
    ],
    [
      'sidebarChanged',
      [...next.values()].filter((item) => {
        const was = old.get(item.id);
        return (
          was &&
          (was.label !== item.label ||
            was.badge !== item.badge ||
            was.value !== item.value)
        );
      }),
    ],
  ];
  return parts
    .filter(([, list]) => list.length)
    .map(([key, list]) => host.text(key, { names: names(list) }))
    .join('. ');
}

/** Executes getState for WarSidebar. */
export function getState(host: SidebarHost): WarSidebarSnapshot {
  return {
    collapsed: host.collapsed,
    open: host.open,
    closed: host.closed,
    active: host.active,
    expanded: [...host.expanded],
    visible: host.visibleRows
      .filter((row) => !row.item.type)
      .map((row) => row.item.id),
  };
}

/** Executes diagnostics for WarSidebar. */
export function diagnostics(host: SidebarHost): { renders: number; rows: number; warnings: string[]; events: string[]; usage: Record<string, number>; } {
  return {
    renders: host.renders,
    rows: host.visibleRows.length,
    warnings: [...host.warnings],
    events: [...host.log],
    usage: { ...host.saved.usage },
  };
}
