import type { DataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import type {
  WarDataViewKey,
  WarDataViewHookContext,
  WarDataViewItem,
  WarDataViewGroupContext,
} from './types.js';
import { dataViewFeatures as F } from './features.js';
import type { WarDataViewGroupSelection } from './groupselect.js';
import { items, error } from './data-view-sort-data-state.js';
import { start } from './data-view-remote-mutations.js';
import type { WarDataViewGroupInfo } from './grouping.js';

/** Executes openDetail for WarDataView. */
export function openDetail(host: DataViewHost, key: WarDataViewKey): void {
  F.setDetailOpen?.(host as never, key, true, 'api');
}
/** Executes closeDetail for WarDataView. */
export function closeDetail(host: DataViewHost, key: WarDataViewKey): void {
  F.setDetailOpen?.(host as never, key, false, 'api');
}
/** Executes expandItem for WarDataView. */
export function expandItem(host: DataViewHost, key: WarDataViewKey): void {
  F.setItemExpanded?.(host as never, [key], true, 'api');
}
/** Executes collapseItem for WarDataView. */
export function collapseItem(host: DataViewHost, key: WarDataViewKey): void {
  F.setItemExpanded?.(host as never, [key], false, 'api');
}
/** Executes reloadChildren for WarDataView. */
export function reloadChildren(host: DataViewHost, key: WarDataViewKey): void {
  F.reloadChildren?.(host as never, key);
}
/** Executes expandToItem for WarDataView. */
export function expandToItem(host: DataViewHost, key: WarDataViewKey): void {
  F.expandToItem?.(host as never, key);
}
/** Executes visibleKeys for WarDataView. */
export function visibleKeys(host: DataViewHost): WarDataViewKey[] {
  return host.visible().map(([key]) => key);
}
/** Executes selectGroup for WarDataView. */
export function selectGroup(host: DataViewHost, keyPath: string[]): void {
  F.selectGroup?.(host as never, keyPath);
}
/** Executes deselectGroup for WarDataView. */
export function deselectGroup(host: DataViewHost, keyPath: string[]): void {
  F.deselectGroup?.(host as never, keyPath);
}
/** Executes getSelection for WarDataView. */
export function getSelection(
  host: DataViewHost,
): WarDataViewGroupSelection | undefined {
  return F.getSelection?.(host as never);
}
/** Executes runHooks for WarDataView. */
export function runHooks(host: DataViewHost, all: boolean): void {
  if (
    !host.itemRendered &&
    !host.itemUpdated &&
    !host.itemRemoved &&
    !host.viewRendered &&
    !host.hooked.size
  )
    return;
  const items = new Map(
    host.visible().map(([k, item]) => [String(k), [k, item] as const]),
  );
  const next = new Map<string, WarDataViewHookContext>();
  if (!all)
    for (const element of host.renderRoot.querySelectorAll<HTMLElement>(
      '[data-war-row][data-key]',
    )) {
      const name = element.dataset.key!;
      const entry = items.get(name);
      if (entry) next.set(name, { element, item: entry[1], key: entry[0] });
    }
  const batch: WarDataViewHookContext[] = [];
  for (const [key, previous] of host.hooked) {
    const current = next.get(key);
    if (!current || current.element !== previous.element)
      host.callHook(host.itemRemoved, previous);
  }
  for (const [key, current] of next) {
    const previous = host.hooked.get(key);
    if (!previous || previous.element !== current.element) {
      host.callHook(host.itemRendered, current);
      batch.push(current);
    } else if (previous.item !== current.item) {
      host.callHook(host.itemUpdated, current);
      batch.push(current);
    }
  }
  host.hooked = next;
  if (batch.length) {
    try {
      host.viewRendered?.(batch);
    } catch (error) {
      console.error('WarDataView viewRendered threw', error);
    }
  }
}
/** Executes sizeOf for WarDataView. */
export function sizeOf(host: DataViewHost, key: WarDataViewKey): number {
  return host.itemSizes.get(key) ?? Math.max(1, host.estimatedItemSize || 48);
}
/** Executes computeWindow for WarDataView. */
export function computeWindow(
  host: DataViewHost,
  flat: [WarDataViewKey, WarDataViewItem][],
): [WarDataViewKey, WarDataViewItem][] {
  const top = host.scrollTop;
  const height = host.clientHeight || 600;
  const engine = host.virtualization?.enabled
    ? F.engineWindow?.(host as never, flat.length, top, height)
    : undefined;
  if (engine) {
    host.virtualWindow = engine;
    host.virtualTotal = flat.length;
    host.virtualKeys = flat.slice(engine.start, engine.end).map(([k]) => k);
    return flat.slice(engine.start, engine.end);
  }
  let offset = 0;
  let start = -1;
  let end = flat.length;
  let before = 0;
  for (let i = 0; i < flat.length; i++) {
    const size = host.sizeOf(flat[i]![0]);
    if (start === -1 && offset + size > top) {
      start = i;
      before = offset;
    }
    if (offset >= top + height) {
      end = i;
      break;
    }
    offset += size;
  }
  if (start === -1) start = Math.max(0, flat.length - 1);
  const overscan = 4;
  const from = Math.max(0, start - overscan);
  const to = Math.min(flat.length, end + overscan);
  for (let i = from; i < start; i++) before -= host.sizeOf(flat[i]![0]);
  let after = 0;
  for (let i = to; i < flat.length; i++) after += host.sizeOf(flat[i]![0]);
  host.virtualWindow = { start: from, end: to, before, after };
  host.virtualTotal = flat.length;
  host.virtualKeys = flat.slice(from, to).map(([key]) => key);
  return flat.slice(from, to);
}
/** Executes measureItem for WarDataView. */
export function measureItem(
  host: DataViewHost,
  key: WarDataViewKey,
): number | undefined {
  const row = host.renderRoot.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  );
  if (!row) return undefined;
  const size = Math.round(
    row.getBoundingClientRect().height || row.offsetHeight,
  );
  if (size > 0 && Math.abs(size - host.sizeOf(key)) > 1) {
    const index = [...host.keyed.keys()].indexOf(key);
    const delta = size - host.sizeOf(key);
    host.itemSizes.set(key, size);
    if (
      index >= 0 &&
      index < host.virtualWindow.start + 4 &&
      host.scrollTop > 0
    )
      host.scrollTop += delta;
    host.itemSizeChange?.({ key, size });
    host.emit('item-size-change', { key, size });
    host.requestUpdate();
  }
  return size;
}
/** Executes scrollToItem for WarDataView. */
export function scrollToItem(host: DataViewHost, index: number): void {
  const flat = host.visible();
  const at = Math.max(0, Math.min(flat.length - 1, Math.trunc(index)));
  let offset = 0;
  for (let i = 0; i < at; i++) offset += host.sizeOf(flat[i]![0]);
  host.scrollTop = offset;
  host.requestUpdate();
}
/** Computes localGroups for WarDataView. */
export function localGroups(host: DataViewHost): WarDataViewGroupContext[] {
  const tree = host.groupTree();
  return tree
    ? (F.flattenGroups?.(
        tree,
        (k) => host.toggleLocalGroup(k),
        (g) => !!F.isGroupCollapsed?.(host, g),
        host.groupOptions,
      ) ?? [])
    : [];
}
/** Executes groupTree for WarDataView. */
export function groupTree(
  host: DataViewHost,
): ReturnType<NonNullable<typeof F.groupTreeFor>> | null {
  if (!host.groupBy || host.grouped || !F.groupTreeFor) return null;
  return F.groupTreeFor(host, host.visible(), {
    ...host.groupOptions,
    groupBy: host.groupBy,
    groupHeaderLabel: host.groupHeaderLabel,
    groupKeyEquals: host.groupKeyEquals,
    maxGroupDepth: host.maxGroupDepth,
  });
}
/** Executes getGroups for WarDataView. */
export function getGroups(host: DataViewHost): WarDataViewGroupInfo[] {
  const tree = host.groupTree();
  return tree ? (F.listGroups?.(tree) ?? []) : [];
}
/** Executes notifyGroups for WarDataView. */
export function notifyGroups(host: DataViewHost): void {
  const groups = host.getGroups();
  const signature = F.groupsSignature?.(groups) ?? '';
  if (signature === host.groupsSeen) return;
  host.groupsSeen = signature;
  host.emit('groups-change', { groups });
  if (groups.some((g) => g.aggregates))
    host.emit('aggregates-change', {
      aggregates: Object.fromEntries(
        groups.map((g) => [g.key, g.aggregates ?? {}]),
      ),
    });
}
/** Executes setGroups for WarDataView. */
export function setGroups(
  host: DataViewHost,
  keyPaths: string[][] | undefined,
  mode: boolean | 'toggle',
  source: 'user' | 'api',
  level?: number,
): void {
  const wanted = keyPaths?.map((p) => F.groupKeyOf?.(p));
  F.setGroupsExpanded?.(
    host as never,
    host
      .getGroups()
      .filter((g) =>
        wanted ? wanted.includes(g.key) : level == null || g.level === level,
      ),
    mode,
    source,
  );
}
/** Executes toggleLocalGroup for WarDataView. */
export function toggleLocalGroup(host: DataViewHost, key: string): void {
  const group = host.getGroups().find((g) => g.key === key);
  if (group) host.setGroups([group.keyPath], 'toggle', 'user');
}
/** Executes expandGroup for WarDataView. */
export function expandGroup(host: DataViewHost, keyPath: string[]): void {
  host.setGroups([keyPath], true, 'api');
}
/** Executes collapseGroup for WarDataView. */
export function collapseGroup(host: DataViewHost, keyPath: string[]): void {
  host.setGroups([keyPath], false, 'api');
}
