import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F } from './features.js';
import { key } from './data-view-masonry-strip-index.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataViewVirtualWindow } from './groupvirtual.js';

/** Executes scrollToGroup for WarDataView. */
export function scrollToGroup(host: DataViewHost, keyPath: string[]): void {
  F.scrollToGroupVirtual?.(host as never, keyPath);
}
/** Executes scrollToGroupItem for WarDataView. */
export function scrollToGroupItem(
  host: DataViewHost,
  key: WarDataViewKey,
): void {
  F.scrollToItemVirtual?.(host as never, key);
}
/** Executes groupWindow for WarDataView. */
export function groupWindow(
  host: DataViewHost,
  scrollTop: number,
  viewport: number,
): WarDataViewVirtualWindow | undefined {
  return F.virtualGroupWindow?.(host as never, scrollTop, viewport);
}
/** Executes refreshGroup for WarDataView. */
export function refreshGroup(host: DataViewHost, keyPath: string[]): void {
  F.refreshGroup?.(host as never, keyPath);
}
/** Executes refreshGroups for WarDataView. */
export function refreshGroups(host: DataViewHost): void {
  F.refreshGroups?.(host as never);
}
