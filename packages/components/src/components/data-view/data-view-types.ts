import type { WarDataViewItem, WarDataViewLoadState, WarDataViewTemplateResult } from './types.js';

export interface RowCache {
  item: WarDataViewItem;
  snapshot: string;
  template: WarDataViewTemplateResult;
}

export interface RequestRun {
  controller: AbortController;
  previous: WarDataViewLoadState;
}
