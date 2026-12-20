import { DataListBaseTemplatesSlots } from './data-list-base-templates-slots.js';
import { getDataListHost } from './data-list-host.js';
import { buildDisplay,collapseAllGroups,expandAllGroups,getGroupSelectionState,getGroups,getNodeSelectionState,groupItemsOf,groupKeys,isGroupCollapsed,toggleGroup,toggleGroupSelection,toggleNodeSelection,treeItems } from './data-list-tree-groups.js';
import type { WarDataListGroup,WarDataListTriState } from './grouping.js';
import type { WarDataListItem,WarDataListKey } from './types.js';

export class DataListBaseTreeGroups extends DataListBaseTemplatesSlots {
  private treeItems(base: WarDataListItem[]): WarDataListItem[] { return treeItems(getDataListHost(this), base); }

  private buildDisplay(): void { buildDisplay(getDataListHost(this)); }

  /** Ordered groups with ids, labels and counts. */
  getGroups(): WarDataListGroup[] { return getGroups(getDataListHost(this)); }

  isGroupCollapsed(id: string): boolean { return isGroupCollapsed(getDataListHost(this), id); }

  toggleGroup(id: string, collapsed?: boolean): void { toggleGroup(getDataListHost(this), id, collapsed); }

  collapseAllGroups(): void { collapseAllGroups(getDataListHost(this)); }

  expandAllGroups(): void { expandAllGroups(getDataListHost(this)); }

  private groupKeys(group: WarDataListGroup): WarDataListKey[] { return groupKeys(getDataListHost(this), group); }

  private groupItemsOf(group: WarDataListGroup): unknown[] { return groupItemsOf(getDataListHost(this), group); }

  /** Tri-state of a group's selection. */
  getGroupSelectionState(id: string): WarDataListTriState { return getGroupSelectionState(getDataListHost(this), id); }

  toggleGroupSelection(id: string): void { toggleGroupSelection(getDataListHost(this), id); }

  /** Tri-state of a tree node derived from its descendants (or itself for leaves). */
  getNodeSelectionState(key: WarDataListKey): WarDataListTriState { return getNodeSelectionState(getDataListHost(this), key); }

  toggleNodeSelection(key: WarDataListKey): void { toggleNodeSelection(getDataListHost(this), key); }
}
