import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewGroupContext,
} from './types.js';
import { dataViewFeatures as F } from './features.js';
import { applySelectionCall } from './data-view-selection-calls.js';
import { getFeatureState } from './data-view-feature-calls.js';
import type { WarDataViewGroupSelection } from './groupselect.js';
import type { WarDataViewGroupInfo } from './grouping.js';

/** Executes openDetail for WarDataView. */
export function openDetail(host: DataViewHost, key: WarDataViewKey): void {
  F.setDetailOpen?.(host, key, true, 'api');
}
/** Executes closeDetail for WarDataView. */
export function closeDetail(host: DataViewHost, key: WarDataViewKey): void {
  F.setDetailOpen?.(host, key, false, 'api');
}
/** Executes expandItem for WarDataView. */
export function expandItem(host: DataViewHost, key: WarDataViewKey): void {
  F.setItemExpanded?.(host, [key], true, 'api');
}
/** Executes collapseItem for WarDataView. */
export function collapseItem(host: DataViewHost, key: WarDataViewKey): void {
  F.setItemExpanded?.(host, [key], false, 'api');
}
/** Executes reloadChildren for WarDataView. */
export function reloadChildren(host: DataViewHost, key: WarDataViewKey): void {
  F.reloadChildren?.(host as never, key);
}
/** Executes expandToItem for WarDataView. */
export function expandToItem(host: DataViewHost, key: WarDataViewKey): void {
  F.expandToItem?.(host, key);
}
/** Executes visibleKeys for WarDataView. */
export function visibleKeys(host: DataViewHost): WarDataViewKey[] {
  return host.visible().map(([key]) => key);
}
/** Executes selectGroup for WarDataView. */
export function applyGroupSelection(host: DataViewHost, keyPath: string[]): void {
  applySelectionCall(host, () => F.selectGroup?.(host, keyPath), undefined);
}
/** Executes deselectGroup for WarDataView. */
export function applyGroupDeselection(host: DataViewHost, keyPath: string[]): void {
  applySelectionCall(host, () => F.deselectGroup?.(host, keyPath), undefined);
}
/** Executes getSelection for WarDataView. */
export function getSelection(
  host: DataViewHost,
): WarDataViewGroupSelection | undefined {
  return getFeatureState(host, 'selection', () => F.getSelection?.(host), undefined);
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
    ? F.engineWindow?.(host, flat.length, top, height)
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
    const size = sizeOf(host, flat[i]![0]);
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
  for (let i = from; i < start; i++) before -= sizeOf(host, flat[i]![0]);
  let after = 0;
  for (let i = to; i < flat.length; i++) after += sizeOf(host, flat[i]![0]);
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
  if (size > 0 && Math.abs(size - sizeOf(host, key)) > 1) {
    const index = [...host.keyed.keys()].indexOf(key);
    const delta = size - sizeOf(host, key);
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
export function updateScrollToItem(host: DataViewHost, index: number): void {
  const flat = host.visible();
  const at = Math.max(0, Math.min(flat.length - 1, Math.trunc(index)));
  let offset = 0;
  for (let i = 0; i < at; i++) offset += sizeOf(host, flat[i]![0]);
  host.scrollTop = offset;
  host.requestUpdate();
}
/** Computes localGroups for WarDataView. */
export function getLocalGroups(host: DataViewHost): WarDataViewGroupContext[] {
  const tree = groupTree(host);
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
  const tree = groupTree(host);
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
    host,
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
  if (group) setGroups(host, [group.keyPath], 'toggle', 'user');
}
/** Executes expandGroup for WarDataView. */
export function updateExpandGroup(host: DataViewHost, keyPath: string[]): void {
  setGroups(host, [keyPath], true, 'api');
}
/** Executes collapseGroup for WarDataView. */
export function updateCollapseGroup(host: DataViewHost, keyPath: string[]): void {
  setGroups(host, [keyPath], false, 'api');
}

// The old names stay importable from this path (deep imports of `./components/*`).
export { handleRunHooks } from './features/hooks.js';
