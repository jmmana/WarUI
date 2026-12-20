import { pendingMutations } from './data-view-remote-mutations.js';
import type {
  WarDataViewKey,
  WarDataViewMutation,
  WarDataViewError,
  WarDataViewItem,
  WarDataViewDataProvider,
  WarDataViewItemsChanged,
  WarDataViewSubscribable,
  WarDataViewEmission,
} from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { settle, writer, addItems, remoteAdd, updateItems, remoteUpdate, removeItems, remoteRemove } from './data-view-remote-mutations.js';
import { insertLocal, swapKey } from './data-view-local-mutations.js';
import { localAdd, localUpdate, localRemove, upsertItems, commitItems } from './data-view-local-mutations.js';
import { pauseStream, resumeStream } from './data-view-stream-control.js';
import { error, items } from './data-view-sort-data-state.js';
import { flushStream, bindStream } from './data-view-stream-control.js';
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
    return addItems(getDataViewHost(this), items);
  }

  protected remoteAdd(
    items: WarDataViewItem | WarDataViewItem[],
    insert: NonNullable<WarDataViewDataProvider['insert']>,
  ): Promise<void> {
    return remoteAdd(getDataViewHost(this), items, insert);
  }

  updateItems(
    items: WarDataViewItem | WarDataViewItem[],
    replace = false,
  ): Promise<void> | void {
    return updateItems(getDataViewHost(this), items, replace);
  }

  protected remoteUpdate(
    items: WarDataViewItem | WarDataViewItem[],
    replace: boolean,
    update: NonNullable<WarDataViewDataProvider['update']>,
  ): Promise<void> {
    return remoteUpdate(getDataViewHost(this), items, replace, update);
  }

  removeItems(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  ): Promise<void> | void {
    return removeItems(getDataViewHost(this), input);
  }

  protected remoteRemove(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
    remove: NonNullable<WarDataViewDataProvider['remove']>,
  ): Promise<void> {
    return remoteRemove(getDataViewHost(this), input, remove);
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
    swapKey(getDataViewHost(this), from, item, to);
  }

  protected localAdd(items: WarDataViewItem | WarDataViewItem[]): void {
    localAdd(getDataViewHost(this), items);
  }

  protected localUpdate(
    items: WarDataViewItem | WarDataViewItem[],
    replace = false,
  ): void {
    localUpdate(getDataViewHost(this), items, replace);
  }

  protected localRemove(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  ): void {
    localRemove(getDataViewHost(this), input);
  }

  upsertItems(items: WarDataViewItem | WarDataViewItem[]): void {
    upsertItems(getDataViewHost(this), items);
  }

  protected commitItems(
    rows: WarDataViewItem[],
    change: WarDataViewItemsChanged,
  ): void {
    commitItems(getDataViewHost(this), rows, change);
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

  protected bindStream(
    source: WarDataViewSubscribable | AsyncIterable<WarDataViewEmission>,
  ): void {
    bindStream(getDataViewHost(this), source);
  }
}
