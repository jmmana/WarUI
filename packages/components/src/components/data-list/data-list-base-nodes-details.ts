import { DataListBaseMutationsWillUpdate } from './data-list-base-mutations-will-update.js';
import { getDataListHost } from './data-list-host.js';
import { collapseAllNodes,expandAllNodes,findNode,getGroupingState,groupingStore,isDetailOpen,isNodeExpanded,loadChildren,loadMoreChildren,persistGrouping,retryChildren,revealKey,setGroupingState,toggleDetail,toggleNode } from './data-list-nodes-details.js';
import type { WarDataListTreeNode } from './grouping.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseNodesDetails extends DataListBaseMutationsWillUpdate {
  private findNode(key: WarDataListKey): WarDataListTreeNode | undefined { return findNode(getDataListHost(this), key); }

  isNodeExpanded(key: WarDataListKey): boolean { return isNodeExpanded(getDataListHost(this), key); }

  toggleNode(key: WarDataListKey, expanded?: boolean): void { toggleNode(getDataListHost(this), key, expanded); }

  expandAllNodes(): void { expandAllNodes(getDataListHost(this)); }

  collapseAllNodes(): void { collapseAllNodes(getDataListHost(this)); }

  /** Expands every ancestor of a key so it becomes visible, then scrolls to it. */
  revealKey(key: WarDataListKey): boolean { return revealKey(getDataListHost(this), key); }

  private loadChildren(key: WarDataListKey, more = false): void { loadChildren(getDataListHost(this), key, more); }

  retryChildren(key: WarDataListKey): void { retryChildren(getDataListHost(this), key); }

  loadMoreChildren(key: WarDataListKey): void { loadMoreChildren(getDataListHost(this), key); }

  isDetailOpen(key: WarDataListKey): boolean { return isDetailOpen(getDataListHost(this), key); }

  toggleDetail(key: WarDataListKey, open?: boolean): void { toggleDetail(getDataListHost(this), key, open); }

  getGroupingState(): string { return getGroupingState(getDataListHost(this)); }

  setGroupingState(state: string): boolean { return setGroupingState(getDataListHost(this), state); }

  private groupingStore() { return groupingStore(getDataListHost(this)); }

  private persistGrouping(): void { persistGrouping(getDataListHost(this)); }
}
