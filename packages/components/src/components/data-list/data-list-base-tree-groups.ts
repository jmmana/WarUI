import { DataListBaseTemplatesSlots } from './data-list-base-templates-slots.js';
import { getDataListHost } from './data-list-host.js';
import { updateCollapseAllGroups, updateExpandAllGroups, getGroupSelectionState, getGroups, getNodeSelectionState, isGroupCollapsed, toggleGroup, toggleGroupSelection, toggleNodeSelection } from './data-list-tree-groups.js';
import type { WarDataListGroup,WarDataListTriState } from './grouping.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseTreeGroups extends DataListBaseTemplatesSlots {

  /** Ordered groups with ids, labels and counts. */
  getGroups(): WarDataListGroup[] { return getGroups(getDataListHost(this)); }

  isGroupCollapsed(id: string): boolean { return isGroupCollapsed(getDataListHost(this), id); }

  toggleGroup(id: string, collapsed?: boolean): void { toggleGroup(getDataListHost(this), id, collapsed); }

  collapseAllGroups(): void { updateCollapseAllGroups(getDataListHost(this)); }

  expandAllGroups(): void { updateExpandAllGroups(getDataListHost(this)); }

  /** Tri-state of a group's selection. */
  getGroupSelectionState(id: string): WarDataListTriState { return getGroupSelectionState(getDataListHost(this), id); }

  toggleGroupSelection(id: string): void { toggleGroupSelection(getDataListHost(this), id); }

  /** Tri-state of a tree node derived from its descendants (or itself for leaves). */
  getNodeSelectionState(key: WarDataListKey): WarDataListTriState { return getNodeSelectionState(getDataListHost(this), key); }

  toggleNodeSelection(key: WarDataListKey): void { toggleNodeSelection(getDataListHost(this), key); }
}
