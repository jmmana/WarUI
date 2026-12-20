import { DataListBaseItemsSource } from './data-list-base-items-source.js';
import { getDataListHost } from './data-list-host.js';
import { a11yKeys,applyList,canRedo,canUndo,current,ensureHistory,focusFirst,focusLast,focusRowAt,isDirty,itemKeyOf,rowHeightGuess } from './data-list-keyboard-focus.js';
import type { Row } from './data-list-types.js';
import { WarDataListHistory } from './editing.js';
import type { WarDataListItem,WarDataListKey } from './types.js';

export class DataListBaseKeyboardFocus extends DataListBaseItemsSource {
  private a11yKeys(event: KeyboardEvent, row: Row): boolean { return a11yKeys(getDataListHost(this), event, row); }

  private rowHeightGuess(): number { return rowHeightGuess(getDataListHost(this)); }

  private focusRowAt(index: number): void { focusRowAt(getDataListHost(this), index); }

  focusFirst(): void { focusFirst(getDataListHost(this)); }

  focusLast(): void { focusLast(getDataListHost(this)); }

  private ensureHistory(): WarDataListHistory { return ensureHistory(getDataListHost(this)); }

  get canUndo(): boolean { return canUndo(getDataListHost(this)); }

  get canRedo(): boolean { return canRedo(getDataListHost(this)); }

  get isDirty(): boolean { return isDirty(getDataListHost(this)); }

  private current(): WarDataListItem[] { return current(getDataListHost(this)); }

  private itemKeyOf(item: WarDataListItem, index: number): WarDataListKey { return itemKeyOf(getDataListHost(this), item, index); }

  /** Replaces the list, records history and syncs according to the commit mode. */
  private applyList(next: WarDataListItem[], label: string, sync?: { type: string; key?: WarDataListKey; item?: WarDataListItem; keys?: WarDataListKey[]; },): void { applyList(getDataListHost(this), next, label, sync); }
}
