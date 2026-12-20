import { DataListBaseGroupHeaders } from './data-list-base-group-headers.js';
import { getDataListHost } from './data-list-host.js';
import { emitKebabEvent,fieldAccessor,getItemByKey,getKey,handleSetItems,items,rangeMode,refresh,reload,setItems } from './data-list-items-source.js';
import type { WarDataListAccessor,WarDataListItem,WarDataListKey,WarDataListPreserveState,WarDataListSource } from './types.js';

export class DataListBaseItemsSource extends DataListBaseGroupHeaders {
  get items(): WarDataListItem[] { return items(getDataListHost(this)); }

  set items(value: WarDataListItem[] | WarDataListSource) { setItems(getDataListHost(this), value); }

  private event(name: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    emitKebabEvent(getDataListHost(this), name, detail);
  }

  private setItems(items: WarDataListItem[]): void { handleSetItems(getDataListHost(this), items); }

  /** Reads a dotted path, bracket-quoted property, or function; errors yield empty text. */
  fieldAccessor(item: WarDataListItem, accessor: WarDataListAccessor | undefined, index = 0,): unknown { return fieldAccessor(getDataListHost(this), item, accessor, index); }

  getKey(item: WarDataListItem, index = getDataListHost(this).rawItems.indexOf(item),): WarDataListKey { return getKey(getDataListHost(this), item, index); }

  getItemByKey(key: WarDataListKey): WarDataListItem { return getItemByKey(getDataListHost(this), key); }

  /**
   * Re-runs the data source and restores scroll, focus and selection by key.
   * Without a source it only re-renders every row. A refresh during active
   * user scrolling waits until scrolling is idle.
   */
  refresh(options?: { preserve?: WarDataListPreserveState }): void { refresh(getDataListHost(this), options); }

  /** Clears the cache, then refreshes. */
  reload(): void { reload(getDataListHost(this)); }

  private get rangeMode(): boolean { return rangeMode(getDataListHost(this)); }
}
