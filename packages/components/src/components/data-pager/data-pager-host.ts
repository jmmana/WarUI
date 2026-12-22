import type { WarElement } from '../../base/war-element.js';
import type { TemplateResult } from 'lit';
import type { LocalizeController } from '../../controllers/localize-controller.js';
import type { PageCache } from './paging.js';
import type { WarPagerState, WarPageSource, WarPageReason, WarPageChange } from './data-pager-types.js';
import type { WarDataPager } from './war-data-pager.js';

/** Every private member the chain classes of the data-pager share. */
export interface WarDataPagerHostInternals {
  referenced: (ids: string | undefined) => string;
  num: (value: number) => string;
  state: WarPagerState;
  pageText: (state: WarPagerState) => string;
  changes: { from: number; to: number; } | undefined;
  readonly i18n: LocalizeController;
  failed: { page: number; pageSize: number; } | undefined;
  renders: number;
  lastRenderMs: number;
  paused: boolean;
  cancelPrefetch: () => void;
  pageCache: PageCache<unknown>;
  perPage: number;
  emit: <T>(name: string, detail: T, options?: { cancelable?: boolean | undefined; }) => boolean;
  base: 0 | 1;
  prefetchTimer: number | undefined;
  prefetchKey: string;
  prefetchOpen: boolean;
  registeredGroup: string | undefined;
  narrow: boolean;
  change: (reason: WarPageReason, wanted: number, size: number, source: WarPageSource) => WarPagerState;
  index: number;
  jumpInvalid: boolean;
  internals: ElementInternals | undefined;
  renderStart: number;
  refocus: boolean;
  bindTarget: () => void;
  schedulePrefetch: () => void;
  sentinel: IntersectionObserver | undefined;
  pending: number | undefined;
  confirmed: { page: number; pageSize: number; cursor: string | undefined; } | undefined;
  text: (key: string, values?: Readonly<Record<string, string | number>>  ) => string;
  jump: (input: HTMLInputElement) => void;
  knownTotal: number | undefined;
  requests: number;
  afterApplied: (detail: WarPageChange) => void;
  applyConfig: () => void;
  restoreSize: () => void;
  restoreUrl: () => void;
  joinGroup: () => void;
  rawIndex: number;
  lastCorrection: string;
  announced: string | undefined;
  announcement: string;
  pageFor: (newSize: number) => number;
  filter: string;
  loadMore: () => void;
  isCompact: boolean;
  totalText: (total: number) => string;
  tipOpen: boolean;
  renderNav: (state: WarPagerState, empty: boolean) => unknown;
  renderJumper: (state: WarPagerState) => unknown;
  onSize: (event: Event) => void;
  interact: (event: Event) => void;
  renderExtras: (state: WarPagerState) => TemplateResult<1>[];
  readonly onKey: (event: KeyboardEvent) => void;
  unwatchSize: (() => void) | undefined;
  unwatchMessages: (() => void) | undefined;
  leaveGroup: () => void;
}

/** The element with its private members visible to the base classes. */
export type WarDataPagerHost = Pick<WarDataPager, keyof WarDataPager> & WarDataPagerHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getDataPagerHost(element: WarElement): WarDataPagerHost {
  return element as unknown as WarDataPagerHost;
}
