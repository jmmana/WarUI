import { DataListBaseRequestsMutations } from './data-list-base-requests-mutations.js';
import { getDataListHost } from './data-list-host.js';
import { applyPagingState,atBottom,followUpdated,groupActive,groupItems,handleSerializePagingState,handleSerializeScrollState,markGrouping,newItemsIndicator,persistPaging,trackBottom,treeActive,unseenCount,warnGrouping } from './data-list-scroll-grouping-persist.js';
import type { WarDataListItem } from './types.js';

export class DataListBaseScrollGroupingPersist extends DataListBaseRequestsMutations {
  serializeScrollState(): string { return handleSerializeScrollState(getDataListHost(this)); }

  /** Serialized pager state for deep links, for example `page=3&pageSize=25`. */
  serializePagingState(): string { return handleSerializePagingState(getDataListHost(this)); }

  applyPagingState(query: string): void { applyPagingState(getDataListHost(this), query); }

  private persistPaging(): void { persistPaging(getDataListHost(this)); }

  /** Whether the viewport sits at the bottom, with the unseen-item counter. */
  get atBottom(): boolean { return atBottom(getDataListHost(this)); }

  get unseenCount(): number { return unseenCount(getDataListHost(this)); }

  private trackBottom(): void { trackBottom(getDataListHost(this)); }

  private followUpdated(): void { followUpdated(getDataListHost(this)); }

  private newItemsIndicator() { return newItemsIndicator(getDataListHost(this)); }

  private warnGrouping(message: string): void { warnGrouping(getDataListHost(this), message); }

  private groupActive(): boolean { return groupActive(getDataListHost(this)); }

  private treeActive(): boolean { return treeActive(getDataListHost(this)); }

  private markGrouping(): void { markGrouping(getDataListHost(this)); }

  private groupItems(base: WarDataListItem[]): WarDataListItem[] { return groupItems(getDataListHost(this), base); }
}
