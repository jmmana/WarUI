import type { WarDataViewEventDetails } from './types-events.js';
import { type PropertyValues } from 'lit';
import type { WarDataViewError, WarDataViewItem, WarDataViewKey, WarDataViewLoadState, WarDataViewDataProvider, WarDataViewMutation, WarDataViewProvider, WarDataViewQuery, WarDataViewHighlight, WarDataViewTemplateResult } from './types.js';
import type { WarDataView } from './war-data-view.js';

/** Private methods of WarDataView. */
export interface DataViewHostMethods {
  scheduleMasonry(): void;
  stripEl(): HTMLElement | null;
  stripBehavior(): ScrollBehavior;
  setLoadState(current: WarDataViewLoadState, reason: string): void;
  key(item: WarDataViewItem, index: number): WarDataViewKey;
  accept(rows: WarDataViewItem[], reason: string): void;
  willUpdate(changes: PropertyValues<WarDataView>): void;
  remoteQuery(): WarDataViewQuery;
  schedulePoll(): void;
  start(refresh: boolean, query: WarDataViewQuery): Promise<void>;
  request(source: Promise<WarDataViewItem[]> | WarDataViewProvider, refresh: boolean, query: WarDataViewQuery, revalidate?: boolean): Promise<void>;
  fail(error: WarDataViewError): void;
  detachSource(): void;
  scheduleUpdate(): Promise<void>;
  settle(kind: WarDataViewMutation['kind'], keys: WarDataViewKey[], outcome: 'pending' | 'commit' | 'rollback', error?: WarDataViewError, extra?: Partial<WarDataViewMutation>): void;
  writer<K extends 'insert' | 'update' | 'remove'>(kind: K): WarDataViewDataProvider[K] | undefined;
  localAdd(items: WarDataViewItem | WarDataViewItem[]): void;
  localUpdate(items: WarDataViewItem | WarDataViewItem[], replace?: boolean): void;
  localRemove(input: WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[]): void;
  flushStream(): void;
  update(changes: PropertyValues<WarDataView>): void;
  warnShortContainer(): void;
  highlightOptions(): Required<WarDataViewHighlight> & { on: boolean; };
  updated(): void;
  itemStyles(item: WarDataViewItem, key: WarDataViewKey, index: number): Record<string, string>;
  render(): WarDataViewTemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<Name extends keyof WarDataViewEventDetails>(
    name: Name,
    detail: WarDataViewEventDetails[Name],
    options?: CustomEventInit<WarDataViewEventDetails[Name]>,
  ): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
