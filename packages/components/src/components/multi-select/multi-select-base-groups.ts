import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { MultiSelectNode, MultiSelectTriState } from './ms-tree.js';
import type { MultiSelectTreeRow } from './ms-nested.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { groupOfValue, groupState } from './multi-select-groups.js';
import { groupSummary, isGroupDisabled, selectNode, nodeState, expandNode, columns, jumpGroup, treeRows, treeValue } from './multi-select-groups.js';
import { toggleGroup, selectGroup, deselectGroup, groupOptions, collapseGroups, expandGroups } from './multi-select-groups.js';
import { moveAcrossGroups, toggleGroupSelection } from './multi-select-groups.js';
import { MultiSelectBaseForm } from './multi-select-base-form.js';

export class MultiSelectBaseGroups extends MultiSelectBaseForm {
  private groupOfValue(value: unknown): string | null | undefined { return groupOfValue(getMultiSelectHost(this), value); }

  /** Tri-state of a group against the current selection (F05). */
  groupState(key: string): MultiSelectTriState { return groupState(getMultiSelectHost(this), key); }

  /** One summary per fully selected group, remaining values stay single (F15). */
  groupSummary(): { summaries: readonly { group: string; count: number }[]; singles: readonly unknown[]; } { return groupSummary(getMultiSelectHost(this)); }

  private isGroupDisabled(key: string | null | undefined): boolean { return isGroupDisabled(getMultiSelectHost(this), key); }

  /** Selects a tree node (cascading when `cascade`), F17/F18. */
  selectNode(id: unknown): boolean { return selectNode(getMultiSelectHost(this), id); }

  nodeState(id: unknown): MultiSelectTriState { return nodeState(getMultiSelectHost(this), id); }

  /** Loads the children of a lazy node once; fires node-loading and load-error (F20). */
  expandNode(id: unknown): Promise<boolean> { return expandNode(getMultiSelectHost(this), id); }

  /** Columns for the cascading layout along an open path (F21). */
  columns(path: readonly unknown[] = []): MultiSelectNode[][] { return columns(getMultiSelectHost(this), path); }

  /** Moves the active option to the first enabled option of the next or previous group (F22). */
  jumpGroup(direction: 1 | -1): boolean { return jumpGroup(getMultiSelectHost(this), direction); }

  /** Tree rows with depth and indent, cut at maxDepth (F16). */
  treeRows(): readonly MultiSelectTreeRow[] { return treeRows(getMultiSelectHost(this)); }

  /** Selection as emitted per treeStrategy (F19). */
  treeValue(): readonly unknown[] { return treeValue(getMultiSelectHost(this)); }

  /** Folds or unfolds a group by its key. */
  toggleGroup(key: string): void { toggleGroup(getMultiSelectHost(this), key); }

  /** Selects every enabled option of a group. */
  selectGroup(key: string): boolean { return selectGroup(getMultiSelectHost(this), key); }

  /** Deselects every option of a group. */
  deselectGroup(key: string): boolean { return deselectGroup(getMultiSelectHost(this), key); }

  private groupOptions(key: string): OptionItem<unknown>[] { return groupOptions(getMultiSelectHost(this), key); }

  /** Folds every group. */
  collapseGroups(): void { collapseGroups(getMultiSelectHost(this)); }

  expandGroups(): void { expandGroups(getMultiSelectHost(this)); }

  /** Moves between group headers and their options; true when it handled the key (A12-F20). */
  private moveAcrossGroups(direction: 1 | -1): boolean { return moveAcrossGroups(getMultiSelectHost(this), direction); }

  /** Toggles every enabled option of the group; mixed counts as not all selected (A12-F20). */
  toggleGroupSelection(key: string): boolean { return toggleGroupSelection(getMultiSelectHost(this), key); }
}
