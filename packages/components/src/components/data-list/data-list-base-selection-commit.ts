import { DataListBaseSelection } from './data-list-base-selection.js';
import { getDataListHost } from './data-list-host.js';
import { additive,announceSelection,clearSelection,commitSelection,deselectKeys,scrollToKey,selectAll,selectAllDataset,selectKeys,selectRange,toggleKey,userSelectAll } from './data-list-selection-commit.js';
import type { WarDataListKey,WarDataListSelectionSource } from './types.js';

export class DataListBaseSelectionCommit extends DataListBaseSelection {
  /** Commits a selection through limits and the veto hook; false when blocked. */
  private commitSelection(proposed: WarDataListKey[], reason: string, source: WarDataListSelectionSource,): boolean { return commitSelection(getDataListHost(this), proposed, reason, source); }

  private announceSelection(count: number): void { announceSelection(getDataListHost(this), count); }

  selectKeys(keys: WarDataListKey[], options: { additive?: boolean } = {},): void { selectKeys(getDataListHost(this), keys, options); }

  deselectKeys(keys: WarDataListKey[]): void { deselectKeys(getDataListHost(this), keys); }

  toggleKey(key: WarDataListKey): void { toggleKey(getDataListHost(this), key); }

  selectRange(from: WarDataListKey, to: WarDataListKey): void { selectRange(getDataListHost(this), from, to); }

  selectAll(): void { selectAll(getDataListHost(this)); }

  clearSelection(): void { clearSelection(getDataListHost(this)); }

  private userSelectAll(source: WarDataListSelectionSource): void { userSelectAll(getDataListHost(this), source); }

  /** Selects the whole dataset using the exclusion model. */
  selectAllDataset(): void { selectAllDataset(getDataListHost(this)); }

  scrollToKey(key: WarDataListKey): boolean { return scrollToKey(getDataListHost(this), key); }

  private additive(event: MouseEvent | KeyboardEvent): boolean { return additive(getDataListHost(this), event); }
}
