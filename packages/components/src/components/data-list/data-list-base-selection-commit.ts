import { DataListBaseSelection } from './data-list-base-selection.js';
import { getDataListHost } from './data-list-host.js';
import { additive, closeSelection, getDeselectKeys, scrollToKey, setAll, setAllDataset, setKeys, setRange, toggleKey } from './data-list-selection-commit.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseSelectionCommit extends DataListBaseSelection {

  selectKeys(keys: WarDataListKey[], options: { additive?: boolean } = {},): void { setKeys(getDataListHost(this), keys, options); }

  deselectKeys(keys: WarDataListKey[]): void { getDeselectKeys(getDataListHost(this), keys); }

  toggleKey(key: WarDataListKey): void { toggleKey(getDataListHost(this), key); }

  selectRange(from: WarDataListKey, to: WarDataListKey): void { setRange(getDataListHost(this), from, to); }

  selectAll(): void { setAll(getDataListHost(this)); }

  clearSelection(): void { closeSelection(getDataListHost(this)); }

  /** Selects the whole dataset using the exclusion model. */
  selectAllDataset(): void { setAllDataset(getDataListHost(this)); }

  scrollToKey(key: WarDataListKey): boolean { return scrollToKey(getDataListHost(this), key); }
}
