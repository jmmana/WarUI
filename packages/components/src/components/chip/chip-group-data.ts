import { getWarChipGroupHost } from './chip-group-host.js';
import {
  applyChipGroupAdd,
  applyChipGroupClear,
  setChipGroupCount,
  applyChipGroupSort,
  getChipGroupActiveValues,
  getChipGroupSelectedData,
} from './chip-group-items.js';

import {
  applyChipGroupRecentAdd,
  applyChipGroupRecentRemove,
  applyChipGroupRecentPin,
} from './chip-group-recent.js';

import { WarChipGroupProperties } from './chip-group-properties.js';

/** Adds the data API (items and recent entries) of the chip group on top of its properties. */
export abstract class WarChipGroupData extends WarChipGroupProperties {
  /** Appends an item. Returns false when it is invalid, a duplicate under `unique`, or `war-add` was cancelled. Safe before the element is connected. */
  add(item: unknown): boolean {
    return applyChipGroupAdd(getWarChipGroupHost(this), item);
  }

  /** Removes every item and clears the selection. Returns false when there was nothing to clear or `war-clear` was cancelled. */
  clear(): boolean {
    return applyChipGroupClear(getWarChipGroupHost(this));
  }

  /** Sets the count of the first chip with the given value; live update for facets. */
  setCount(value: string, count: number): boolean {
    return setChipGroupCount(getWarChipGroupHost(this), value, count);
  }

  /** Sorts data-driven `items` using locale-aware collation (`Intl.Collator`). */
  sortByLocale(
    locale = this.ownerDocument.documentElement.lang || 'en',
    options?: Intl.CollatorOptions,
  ): void {
    applyChipGroupSort(getWarChipGroupHost(this), locale, options);
  }

  /** Values that count as active: the selection, or every enabled chip when nothing is selectable. */
  get activeValues(): string[] {
    return getChipGroupActiveValues(getWarChipGroupHost(this));
  }

  /** The `data` of the selected chips, or of every active chip when nothing is selectable. */
  get selectedData(): unknown[] {
    return getChipGroupSelectedData(getWarChipGroupHost(this));
  }

  /** Adds (or moves to the front) a recent entry. Returns false when it is invalid or the list is full of pinned entries. */
  addRecent(entry: unknown): boolean {
    return applyChipGroupRecentAdd(getWarChipGroupHost(this), entry);
  }

  /** Removes a recent entry by value. Returns false when it is not there. */
  removeRecent(value: string): boolean {
    return applyChipGroupRecentRemove(getWarChipGroupHost(this), value);
  }

  /** Pins or unpins a recent entry; pinned entries are listed first and never dropped by the limit. */
  pinRecent(value: string, pinned = true): boolean {
    return applyChipGroupRecentPin(getWarChipGroupHost(this), value, pinned);
  }
}
