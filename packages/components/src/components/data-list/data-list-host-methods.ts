import type { WarDataListKey, WarDataListRequest, WarDataListState, WarDataListTemplateContext } from './types.js';
import type { Row, RequestRun } from './data-list-types.js';

/** Private methods of WarDataList. */
export interface DataListHostMethods {
  event(name: string, detail: unknown): void;
  context(row: Row): WarDataListTemplateContext;
  label(row: Row): string;
  columns(): number;
  current(): unknown[];
  onDragStart(event: DragEvent, row: Row): void;
  onDragOver(event: DragEvent): void;
  onDrop(event: DragEvent): void;
  onDragEnd(): void;
  moveToPair(keys: WarDataListKey[]): number;
  scroller(): HTMLElement | null;
  disabled(row: Row): boolean;
  state(state: WarDataListState): void;
  load(append?: boolean): void;
  request(run: RequestRun): WarDataListRequest;
  accept(value: unknown): void;
  attempt(run: RequestRun, attempt: number): Promise<void>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
