import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F } from './features.js';
import { handlePartCall } from './data-view-feature-calls.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataViewVirtualWindow } from './groupvirtual.js';

/** Executes scrollToGroup for WarDataView. */
function handleGroupScroll(host: DataViewHost, keyPath: string[]): void {
  handlePartCall(host, 'localGroups', 'scrollToGroupVirtual', undefined, keyPath);
}
/** Executes scrollToGroupItem for WarDataView. */
function handleGroupItemScroll(
  host: DataViewHost,
  key: WarDataViewKey,
): void {
  handlePartCall(host, 'localGroups', 'scrollToItemVirtual', undefined, key);
}
/** Executes groupWindow for WarDataView. */
export function groupWindow(
  host: DataViewHost,
  scrollTop: number,
  viewport: number,
): WarDataViewVirtualWindow | undefined {
  return F.virtualGroupWindow?.(host, scrollTop, viewport);
}
/** Executes refreshGroup for WarDataView. */
function updateGroup(host: DataViewHost, keyPath: string[]): void {
  handlePartCall(host, 'localGroups', 'refreshGroup', undefined, keyPath);
}
/** Executes refreshGroups for WarDataView. */
function updateGroups(host: DataViewHost): void {
  handlePartCall(host, 'localGroups', 'refreshGroups', undefined);
}

export { handleGroupScroll as scrollToGroup, handleGroupItemScroll as scrollToGroupItem, updateGroup as refreshGroup, updateGroups as refreshGroups };
