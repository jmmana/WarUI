import { DataListBaseMutationsWillUpdate } from './data-list-base-mutations-will-update.js';
import { getDataListHost } from './data-list-host.js';
import { updateCollapseAllNodes, updateExpandAllNodes, getGroupingState, isDetailOpen, isNodeExpanded, loadMoreChildren, handleRetryChildren, updateRevealKey, setGroupingState, toggleDetail, toggleNode } from './data-list-nodes-details.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseNodesDetails extends DataListBaseMutationsWillUpdate {

  isNodeExpanded(key: WarDataListKey): boolean { return isNodeExpanded(getDataListHost(this), key); }

  toggleNode(key: WarDataListKey, expanded?: boolean): void { toggleNode(getDataListHost(this), key, expanded); }

  expandAllNodes(): void { updateExpandAllNodes(getDataListHost(this)); }

  collapseAllNodes(): void { updateCollapseAllNodes(getDataListHost(this)); }

  /** Expands every ancestor of a key so it becomes visible, then scrolls to it. */
  revealKey(key: WarDataListKey): boolean { return updateRevealKey(getDataListHost(this), key); }

  retryChildren(key: WarDataListKey): void { handleRetryChildren(getDataListHost(this), key); }

  loadMoreChildren(key: WarDataListKey): void { loadMoreChildren(getDataListHost(this), key); }

  isDetailOpen(key: WarDataListKey): boolean { return isDetailOpen(getDataListHost(this), key); }

  toggleDetail(key: WarDataListKey, open?: boolean): void { toggleDetail(getDataListHost(this), key, open); }

  getGroupingState(): string { return getGroupingState(getDataListHost(this)); }

  setGroupingState(state: string): boolean { return setGroupingState(getDataListHost(this), state); }
}
