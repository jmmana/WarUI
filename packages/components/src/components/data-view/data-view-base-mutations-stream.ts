import { pendingMutations } from './data-view-remote-mutations.js';
import type { WarDataViewKey, WarDataViewItem } from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { writer, createItems, updateItems, closeItems } from './data-view-remote-mutations.js';
import { getInsertLocal, getSwapKey } from './data-view-local-mutations.js';
import { getLocalUpdate, getUpsertItems } from './data-view-local-mutations.js';
import { pauseStream, toggleStream } from './data-view-stream-control.js';
import { DataViewRemoteQueryBase } from './data-view-base-remote-query.js';

/** Holds the item mutation, local add, update, remove and stream handling of the data view. */
export class DataViewMutationsStreamBase extends DataViewRemoteQueryBase {
  get pendingMutations(): WarDataViewKey[] {
    return pendingMutations(getDataViewHost(this));
  }

  protected writer<K extends 'insert' | 'update' | 'remove'>(kind: K) {
    return writer<K>(getDataViewHost(this), kind);
  }

  addItems(items: WarDataViewItem | WarDataViewItem[]): Promise<void> | void {
    return createItems(getDataViewHost(this), items);
  }

  updateItems(
    items: WarDataViewItem | WarDataViewItem[],
    replace = false,
  ): Promise<void> | void {
    return updateItems(getDataViewHost(this), items, replace);
  }

  removeItems(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  ): Promise<void> | void {
    return closeItems(getDataViewHost(this), input);
  }

  /** Adds items locally without calling the provider. */
  insertLocal(items: WarDataViewItem | WarDataViewItem[]): void {
    getInsertLocal(getDataViewHost(this), items);
  }

  /** Replaces a temporary key by a server-assigned one. */
  swapKey(
    from: WarDataViewKey,
    item: WarDataViewItem,
    to: WarDataViewKey,
  ): void {
    getSwapKey(getDataViewHost(this), from, item, to);
  }

  protected localUpdate(
    items: WarDataViewItem | WarDataViewItem[],
    replace = false,
  ): void {
    getLocalUpdate(getDataViewHost(this), items, replace);
  }

  upsertItems(items: WarDataViewItem | WarDataViewItem[]): void {
    getUpsertItems(getDataViewHost(this), items);
  }

  pauseStream(): void {
    pauseStream(getDataViewHost(this));
  }

  resumeStream(): void {
    toggleStream(getDataViewHost(this));
  }
}
