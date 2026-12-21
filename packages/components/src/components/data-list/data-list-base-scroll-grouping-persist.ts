import { DataListBaseRequestsMutations } from './data-list-base-requests-mutations.js';
import { getDataListHost } from './data-list-host.js';
import { applyPagingState, atBottom, handleSerializePagingState, handleSerializeScrollState, unseenCount } from './data-list-scroll-grouping-persist.js';

export class DataListBaseScrollGroupingPersist extends DataListBaseRequestsMutations {
  serializeScrollState(): string { return handleSerializeScrollState(getDataListHost(this)); }

  /** Serialized pager state for deep links, for example `page=3&pageSize=25`. */
  serializePagingState(): string { return handleSerializePagingState(getDataListHost(this)); }

  applyPagingState(query: string): void { applyPagingState(getDataListHost(this), query); }

  /** Whether the viewport sits at the bottom, with the unseen-item counter. */
  get atBottom(): boolean { return atBottom(getDataListHost(this)); }

  get unseenCount(): number { return unseenCount(getDataListHost(this)); }
}
