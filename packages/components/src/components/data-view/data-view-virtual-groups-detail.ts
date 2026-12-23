import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewGroupContext,
} from './types.js';
import { dataViewFeatures as F } from './features.js';
import { applySelectionCall } from './data-view-selection-calls.js';
import { handlePartCall, getFeatureState } from './data-view-feature-calls.js';
import type { WarDataViewGroupSelection } from './groupselect.js';
import type { WarDataViewGroupInfo } from './grouping.js';

/** Executes openDetail for WarDataView. */
export function openDetail(host: DataViewHost, key: WarDataViewKey): void {
  handlePartCall(host, 'localGroups', 'setDetailOpen', undefined, key, true, 'api');
}
/** Executes closeDetail for WarDataView. */
export function closeDetail(host: DataViewHost, key: WarDataViewKey): void {
  handlePartCall(host, 'localGroups', 'setDetailOpen', undefined, key, false, 'api');
}
/** Executes expandItem for WarDataView. */
function openItem(host: DataViewHost, key: WarDataViewKey): void {
  handlePartCall(host, 'localGroups', 'setItemExpanded', undefined, [key], true, 'api');
}
/** Executes collapseItem for WarDataView. */
function closeItem(host: DataViewHost, key: WarDataViewKey): void {
  handlePartCall(host, 'localGroups', 'setItemExpanded', undefined, [key], false, 'api');
}
/** Executes reloadChildren for WarDataView. */
function loadChildrenAgain(host: DataViewHost, key: WarDataViewKey): void {
  handlePartCall(host, 'localGroups', 'reloadChildren', undefined, key);
}
/** Executes expandToItem for WarDataView. */
function openToItem(host: DataViewHost, key: WarDataViewKey): void {
  handlePartCall(host, 'localGroups', 'expandToItem', undefined, key);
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
  // An open detail panel is part of what the item takes up.
  const panel = row.nextElementSibling?.matches('[part=detail]')
    ? (row.nextElementSibling as HTMLElement).offsetHeight
    : 0;
  const size = Math.round(
    (row.getBoundingClientRect().height || row.offsetHeight) + panel,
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
  return F.getLocalGroups?.(host) ?? [];
}
/** Executes groupTree for WarDataView. */
function getGroupTree(
  host: DataViewHost,
): ReturnType<NonNullable<typeof F.groupTreeFor>> | null {
  return F.computeGroupTree?.(host) ?? null;
}
export { getGroupTree as groupTree };
/** Executes getGroups for WarDataView. */
export function getGroups(host: DataViewHost): WarDataViewGroupInfo[] {
  return F.getGroups?.(host) ?? [];
}
/** Executes notifyGroups for WarDataView. */
function emitGroupChanges(host: DataViewHost): void {
  F.emitGroups?.(host);
}
export { emitGroupChanges as notifyGroups };
/** Executes setGroups for WarDataView. */
export function setGroups(
  host: DataViewHost,
  keyPaths: string[][] | undefined,
  mode: boolean | 'toggle',
  source: 'user' | 'api',
  level?: number,
): void {
  handlePartCall(host, 'localGroups', 'setGroups', undefined, keyPaths, mode, source, level);
}
/** Executes toggleLocalGroup for WarDataView. */
export function toggleLocalGroup(host: DataViewHost, key: string): void {
  handlePartCall(host, 'localGroups', 'toggleLocalGroup', undefined, key);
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

export { openItem as expandItem, closeItem as collapseItem, loadChildrenAgain as reloadChildren, openToItem as expandToItem };
