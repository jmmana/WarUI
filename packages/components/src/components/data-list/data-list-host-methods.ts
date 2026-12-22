import type { WarDataListKey, WarDataListRequest, WarDataListState, WarDataListTemplateContext } from './types.js';
import type { Row, RequestRun } from './data-list-types.js';

/** Private methods of WarDataList. */
export interface DataListHostMethods {
  event(name: string, detail: unknown): void;
  context(row: Row): WarDataListTemplateContext;
  label(row: Row): string;
  columns(): number;
  current(): unknown[];
  handleDragStartEvent(event: DragEvent, row: Row): void;
  handleDragOverEvent(event: DragEvent): void;
  handleDrop(event: DragEvent): void;
  handleDragEnd(): void;
  handleMoveToPair(keys: WarDataListKey[]): number;
  scroller(): HTMLElement | null;
  disabled(row: Row): boolean;
  chips(): { id: string; label: string; remove: () => void; }[];
  state(state: WarDataListState): void;
  load(append?: boolean): void;
  createRequest(run: RequestRun): WarDataListRequest;
  applySource(value: unknown): void;
  attempt(run: RequestRun, attempt: number): Promise<void>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
