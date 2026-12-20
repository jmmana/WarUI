import type { WarElement } from '../../base/war-element.js';
import type { WarPagination } from './war-pagination.js';
import { nothing, type PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarPaginationItem } from './pagination-items.js';
import type { WarPaginationResponse } from './pagination-data.js';
import type { WarPaginationSource, WarPaginationState, WarPaginationVariant } from './pagination-types.js';

/** Private and protected members of WarPagination used by the split modules. */
export interface PaginationInternals {
  width: number;
  error: unknown;
  jumpValue: string;
  jumpError: string;
  announcement: string;
  narrow: boolean;
  pending: boolean;
  localize: LocalizeController;
  warned: string;
  rangeKey: string | undefined;
  announceTimer: number | undefined;
  debounceTimer: number | undefined;
  debounced: { page: number; source: WarPaginationSource; } | undefined;
  guard: number;
  abort: AbortController | undefined;
  requestId: number;
  loadedPage: number | undefined;
  pages: Map<string, WarPaginationResponse<unknown>>;
  cursors: Map<number, string>;
  unbind: (() => void) | undefined;
  syncing: boolean;
  configWarnings: string[];
  resize: ResizeObserver | undefined;
  defaults: { page: number; pageSize: number; };
  sentinel: IntersectionObserver | undefined;
  watched: Element | undefined;
  refocus: string | undefined;
  onViewport: () => void;
  text(key: string, values?: Record<string, string | number>): string;
  loadLocale(): void;
  firstUpdated(): void;
  readonly unknownTotal: boolean;
  readonly rowsPerPage: number;
  trimCursors(): void;
  requestChange(page: number, pageSize: number, source: WarPaginationSource, all?: unknown): boolean;
  apply(page: number, pageSize: number, all: boolean, previous: WarPaginationState, source: WarPaginationSource): void;
  navigate(page: number, source: WarPaginationSource): void;
  fetchPage(page: number, signal: AbortSignal): Promise<WarPaginationResponse>;
  load(from: number | undefined): Promise<void>;
  readUrl: () => void;
  write(): void;
  restore(): void;
  willUpdate(changed: PropertyValues<WarPagination>): void;
  bindController(): void;
  pushController(state: WarPaginationState): void;
  clampPage(page: number): number;
  updated(changed: PropertyValues<WarPagination>): void;
  name(): string;
  pageText(page: number): string;
  isOff(item: WarPaginationItem): boolean;
  renderEllipsis(item: WarPaginationItem): import("lit").TemplateResult<1>;
  slots(item: WarPaginationItem, current: boolean): string[];
  slotClass(item: WarPaginationItem, current: boolean): string | typeof nothing;
  slotStyle(item: WarPaginationItem, current: boolean): string | typeof nothing;
  renderContent(item: WarPaginationItem, current: boolean): unknown;
  renderItem(item: WarPaginationItem): import("lit").TemplateResult<1>;
  onKeydown(event: KeyboardEvent): void;
  watchSentinel(): void;
  renderMore(variant: WarPaginationVariant): import("lit").TemplateResult<1>;
  number(value: number): string;
  noun(count: number | undefined): string;
  announce(): void;
  renderInfo(): import("lit").TemplateResult<1>;
  renderSize(): unknown;
  renderJumper(): unknown;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarPagination as the split modules see it: public members plus PaginationInternals. */
export type PaginationHost = Pick<WarPagination, keyof WarPagination> & PaginationInternals;

/** Gives the split modules typed access to the element's private members. */
export function getPaginationHost(element: WarElement): PaginationHost {
  return element as unknown as PaginationHost;
}
