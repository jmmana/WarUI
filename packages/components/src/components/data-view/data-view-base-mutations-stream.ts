import { pendingMutations } from './data-view-remote-mutations.js';
import type { WarDataViewKey, WarDataViewMutation, WarDataViewError, WarDataViewItem } from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { settle, writer, createItems, updateItems, closeItems } from './data-view-remote-mutations.js';
import { insertLocal, getSwapKey } from './data-view-local-mutations.js';
import { getLocalAdd, getLocalUpdate, getLocalRemove, getUpsertItems } from './data-view-local-mutations.js';
import { pauseStream, resumeStream } from './data-view-stream-control.js';
import { flushStream } from './data-view-stream-control.js';
import { DataViewRemoteQueryBase } from './data-view-base-remote-query.js';

/** Holds the item mutation, local add, update, remove and stream handling of the data view. */
export class DataViewMutationsStreamBase extends DataViewRemoteQueryBase {
  get pendingMutations(): WarDataViewKey[] {
    return pendingMutations(getDataViewHost(this));
  }

  protected settle(
    kind: WarDataViewMutation['kind'],
    keys: WarDataViewKey[],
    outcome: 'pending' | 'commit' | 'rollback',
    error?: WarDataViewError,
    extra?: Partial<WarDataViewMutation>,
  ): void {
    settle(getDataViewHost(this), kind, keys, outcome, error, extra);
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
    insertLocal(getDataViewHost(this), items);
  }

  /** Replaces a temporary key by a server-assigned one. */
  swapKey(
    from: WarDataViewKey,
    item: WarDataViewItem,
    to: WarDataViewKey,
  ): void {
    getSwapKey(getDataViewHost(this), from, item, to);
  }

  protected localAdd(items: WarDataViewItem | WarDataViewItem[]): void {
    getLocalAdd(getDataViewHost(this), items);
  }

  protected localUpdate(
    items: WarDataViewItem | WarDataViewItem[],
    replace = false,
  ): void {
    getLocalUpdate(getDataViewHost(this), items, replace);
  }

  protected localRemove(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  ): void {
    getLocalRemove(getDataViewHost(this), input);
  }

  upsertItems(items: WarDataViewItem | WarDataViewItem[]): void {
    getUpsertItems(getDataViewHost(this), items);
  }

  pauseStream(): void {
    pauseStream(getDataViewHost(this));
  }

  resumeStream(): void {
    resumeStream(getDataViewHost(this));
  }

  protected flushStream(): void {
    flushStream(getDataViewHost(this));
  }
}
