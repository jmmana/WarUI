import { type PropertyValues } from 'lit';
import type { WarDataViewItem, WarDataViewKey, WarDataViewDataProvider, WarDataViewLoadReason, WarDataViewProvider, WarDataViewQuery, WarDataViewHighlight, WarDataViewTemplateResult } from './types.js';
import type { WarDataView } from './war-data-view.js';

/** Private methods of WarDataView. */
export interface DataViewHostMethods {
  stripBehavior(): ScrollBehavior;
  key(item: WarDataViewItem, index: number): WarDataViewKey;
  willUpdate(changes: PropertyValues<WarDataView>): void;
  remoteQuery(): WarDataViewQuery;
  requery(reason: WarDataViewLoadReason, delay?: number): void;
  start(refresh: boolean, query: WarDataViewQuery): Promise<void>;
  request(source: Promise<WarDataViewItem[]> | WarDataViewProvider, refresh: boolean, query: WarDataViewQuery, revalidate?: boolean): Promise<void>;
  scheduleUpdate(): Promise<void>;
  writer<K extends 'insert' | 'update' | 'remove'>(kind: K): WarDataViewDataProvider[K] | undefined;
  localUpdate(items: WarDataViewItem | WarDataViewItem[], replace?: boolean): void;
  update(changes: PropertyValues<WarDataView>): void;
  warnShortContainer(): void;
  highlightOptions(): Required<WarDataViewHighlight> & { on: boolean; };
  updated(): void;
  itemStyles(item: WarDataViewItem, key: WarDataViewKey, index: number): Record<string, string>;
  render(): WarDataViewTemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
