import { css, html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  gridColumns,
  getLayoutStrategy,
  masonryColumns,
  masonryPlace,
  navigateIndex,
  responsiveLayoutFor,
} from './layout.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarDataListRangeLoader } from './range.js';
import { WarDataListCache, type WarDataListCacheOptions } from './cache.js';
import type {
  WarDataListAccessor,
  WarDataListCancelPolicy,
  WarDataListDiff,
  WarDataListDiffStrategy,
  WarDataListErrorTemplate,
  WarDataListItem,
  WarDataListClientFilter,
  WarDataListClientSort,
  WarDataListItemTemplate,
  WarDataListKey,
  WarDataListLoadMode,
  WarDataListMutation,
  WarDataListPreserveState,
  WarDataListScrollAnchor,
  WarDataListStateRestore,
  WarDataListMutationResult,
  WarDataListMode,
  WarDataListPatch,
  WarDataListProvider,
  WarDataListRequest,
  WarDataListResponse,
  WarDataListRetryPolicy,
  WarDataListSource,
  WarDataListState,
  WarDataListTemplateResult,
  WarDataListTrackingMode,
  WarDataListDensity,
  WarDataListDividerTemplate,
  WarDataListDividers,
  WarDataListEmptyTemplate,
  WarDataListErrorPlacement,
  WarDataListGridOptions,
  WarDataListHeaderTemplate,
  WarDataListItemSlots,
  WarDataListLayoutChange,
  WarDataListLayoutName,
  WarDataListLayoutReason,
  WarDataListLayoutToggle,
  WarDataListMasonryOptions,
  WarDataListMediaLoading,
  WarDataListResponsiveLayout,
  WarDataListSizeMode,
  WarDataListSkeletonShape,
  WarDataListSkeletonTemplate,
  WarDataListStateStorage,
  WarDataListTemplateContext,
  WarDataListTemplateDefinition,
  WarDataListTransitions,
} from './types.js';

interface Row {
  key: WarDataListKey;
  token: object;
  item: unknown;
  index: number;
  content?: WarDataListTemplateResult | string;
  checksum?: string;
  ctxKey?: string;
}
interface Placeholder {
  __placeholder: number;
}
const isPlaceholder = (item: unknown): item is Placeholder =>
  typeof item === 'object' &&
  item !== null &&
  typeof (item as Placeholder).__placeholder === 'number';

interface ViewSnapshot {
  scrollTop: number;
  anchorKey?: WarDataListKey;
  anchorOffset: number;
  focusKey?: WarDataListKey;
  focusIndex: number;
  selected: WarDataListKey[];
  preserve: WarDataListPreserveState;
}

interface RequestRun {
  source: WarDataListSource | WarDataListProvider;
  provider: boolean;
  request?: WarDataListRequest;
  controller: AbortController;
  cleanups: Set<() => void>;
  append?: boolean;
}

/**
 * Accessible keyed data binding with cancellable providers and streams.
 *
 * @tag war-data-list
 */
export class WarDataList extends WarElement {
  static override properties = {
    items: { attribute: false, noAccessor: true },
    itemKey: { attribute: false },
    itemTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    textField: { attribute: false },
    valueField: { attribute: false },
    descriptionField: { attribute: false },
    ariaLabelField: { attribute: false },
    trackingMode: { attribute: 'tracking-mode' },
    observeMutations: { type: Boolean, attribute: 'observe-mutations' },
    observationDepth: { type: Number, attribute: 'observation-depth' },
    animateChanges: { type: Boolean, attribute: 'animate-changes' },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    diffStrategy: { attribute: 'diff-strategy' },
    selectedKeys: { attribute: false },
    dataSource: { attribute: false },
    dataProvider: { attribute: false },
    loadingTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    loadingDelay: { type: Number },
    timeout: { type: Number },
    retryPolicy: { attribute: false },
    keepStaleOnError: { type: Boolean },
    cancelPolicy: { attribute: 'cancel-policy' },
    patchMode: { type: Boolean },
    patchUpsert: { type: Boolean },
    start: { type: Number },
    count: { type: Number },
    sort: { attribute: false },
    filter: { attribute: false },
    cursor: { attribute: false },
    loadMode: { attribute: 'load-mode' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    pageSize: { type: Number, attribute: 'page-size' },
    loadMoreTemplate: { attribute: false },
    mode: {},
    autoThreshold: { type: Number, attribute: 'auto-threshold' },
    clientSort: { attribute: false },
    clientFilter: { attribute: false },
    virtualize: { type: Boolean },
    cache: { attribute: false },
    rangeBuffer: { type: Number, attribute: 'range-buffer' },
    pageCacheSize: { type: Number, attribute: 'page-cache-size' },
    placeholderTemplate: { attribute: false },
    scrollDebounce: { type: Number, attribute: 'scroll-debounce' },
    preserveState: { attribute: false },
    scrollAnchor: { attribute: 'scroll-anchor' },
    pendingTemplate: { attribute: false },
    viewportStart: { type: Number },
    viewportCount: { type: Number },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    stickyHeader: { type: Boolean, attribute: 'sticky-header' },
    stickyFooter: { type: Boolean, attribute: 'sticky-footer' },
    dividers: {},
    dividerInset: { type: Number, attribute: 'divider-inset' },
    dividerTemplate: { attribute: false },
    emptyReason: { attribute: 'empty-reason' },
    loading: { type: Boolean },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    skeletonShape: { attribute: 'skeleton-shape' },
    error: { attribute: false },
    errorPlacement: { attribute: 'error-placement' },
    itemSlots: { attribute: false },
    density: {},
    defaultDensity: { attribute: 'default-density' },
    itemSize: { attribute: false },
    estimatedItemSize: { type: Number, attribute: 'estimated-item-size' },
    sizeMode: { attribute: 'size-mode' },
    itemClass: { attribute: false },
    itemStyle: { attribute: false },
    itemAttributes: { attribute: false },
    itemState: { attribute: false },
    layout: {},
    defaultLayout: { attribute: 'default-layout' },
    gridOptions: { attribute: false },
    masonryOptions: { attribute: false },
    cardTemplate: { attribute: false },
    mediaAspectRatio: { type: Number, attribute: 'media-aspect-ratio' },
    mediaLoading: { attribute: 'media-loading' },
    mediaFallback: { attribute: false },
    templates: { attribute: false },
    templateSelector: { attribute: false },
    responsiveLayout: { attribute: false },
    layoutToggle: { attribute: false },
    layoutTemplates: { attribute: false },
    layoutPrecedence: { attribute: 'layout-precedence' },
    stateStorage: { attribute: false },
    transitions: { attribute: false },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
  };
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      .scroller {
        --_pad: 0.5rem;
        --_gap: 0.5rem;
        --_min: 2.5rem;
        max-block-size: 24rem;
        overflow: auto;
        position: relative;
      }
      .scroller[data-density='compact'] {
        --_pad: 0.125rem 0.5rem;
        --_gap: 0.25rem;
        --_min: 1.75rem;
      }
      .scroller[data-density='spacious'] {
        --_pad: 1rem;
        --_gap: 1rem;
        --_min: 3.5rem;
      }
      .list {
        display: block;
      }
      .list.grid,
      .list.masonry,
      .list[style*='grid-template'] {
        display: grid;
        gap: var(--war-datalist-gap, var(--_gap));
      }
      .mcol {
        display: flex;
        flex-direction: column;
        gap: var(--war-datalist-gap, var(--_gap));
      }
      .item {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        min-block-size: var(--war-datalist-item-min-height, var(--_min));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .list.grid .item,
      .list.masonry .item {
        flex-direction: column;
        align-items: stretch;
        border: 1px solid
          var(--war-color-outline-variant, var(--war-color-outline));
        border-radius: var(--war-radius-md, 0.5rem);
      }
      .list.grid .item {
        aspect-ratio: var(--_tile-ratio, auto);
      }
      .header,
      .footer-template {
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .header.sticky {
        position: sticky;
        inset-block-start: 0;
        z-index: 2;
        background: var(--war-color-surface);
      }
      .footer-template.sticky {
        position: sticky;
        inset-block-end: 0;
        z-index: 2;
        background: var(--war-color-surface);
      }
      .divider {
        block-size: 1px;
        background: var(--war-color-outline-variant, var(--war-color-outline));
      }
      .divider.custom {
        block-size: auto;
        background: none;
      }
      .skeleton {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .bone {
        display: block;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(
          --war-color-surface-variant,
          var(--war-color-outline-variant)
        );
        animation: pulse 1.2s ease-in-out infinite;
      }
      .avatar-bone {
        inline-size: 2rem;
        block-size: 2rem;
        border-radius: 50%;
      }
      .skeleton.line .avatar-bone {
        display: none;
      }
      .skeleton.card {
        flex-direction: column;
        align-items: stretch;
      }
      .skeleton.card .avatar-bone {
        inline-size: 100%;
        border-radius: var(--war-radius-sm, 0.25rem);
        block-size: 6rem;
      }
      .line-bone {
        flex: 1;
        block-size: 1rem;
      }
      @keyframes pulse {
        50% {
          opacity: 0.5;
        }
      }
      .slot.body {
        flex: 1;
        min-inline-size: 0;
      }
      .slot.title {
        font-weight: 600;
      }
      .slot.subtitle,
      .slot.meta {
        color: var(--war-color-on-surface-variant, var(--war-color-on-surface));
        font-size: 0.875em;
      }
      .slot.actions {
        display: flex;
        gap: 0.25rem;
      }
      .media {
        overflow: hidden;
      }
      .media-img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      .avatar-img {
        inline-size: 2.5rem;
        block-size: 2.5rem;
        border-radius: 50%;
        object-fit: cover;
      }
      .item.animated {
        animation: arrive var(--_dur, 200ms) var(--_ease, ease);
      }
      .toggle {
        display: flex;
        gap: 0.25rem;
      }
      .description {
        display: block;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      .changed {
        animation: arrive 160ms ease-out;
      }
      @keyframes arrive {
        from {
          opacity: 0.5;
          transform: translateY(0.25rem);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .changed,
        .item.animated,
        .bone {
          animation: none;
        }
      }
    `,
  ];

  private rawItems: WarDataListItem[] = [];
  private proxyItems?: WarDataListItem[];
  private proxyDepth = -1;
  private rows: Row[] = [];
  private byKey = new Map<WarDataListKey, Row>();
  private dirty = true;
  private forced = new Set<WarDataListKey>();
  private forceAll = false;
  private sourceFromItems?: WarDataListSource;
  private runs = new Set<RequestRun>();
  private activeSource?: WarDataListSource;
  private lastDiff: WarDataListDiff = {
    inserted: [],
    updated: [],
    removed: [],
    moved: [],
  };
  private showLoading = false;
  declare error?: unknown;
  private loadError: unknown;
  private announcement = '';
  private announcementAt = -Infinity;
  private pendingPatches: WarDataListPatch[] = [];
  private hasSnapshot = false;
  private restoreFocus = false;

  declare headerTemplate?: WarDataListHeaderTemplate;
  declare footerTemplate?: WarDataListHeaderTemplate;
  declare stickyHeader: boolean;
  declare stickyFooter: boolean;
  declare dividers: WarDataListDividers;
  declare dividerInset: number;
  declare dividerTemplate?: WarDataListDividerTemplate;
  declare emptyReason: string;
  declare loading: boolean;
  declare skeletonCount: number;
  declare skeletonShape: WarDataListSkeletonShape;
  declare errorPlacement: WarDataListErrorPlacement;
  declare itemSlots?: WarDataListItemSlots;
  declare density: WarDataListDensity;
  declare defaultDensity?: WarDataListDensity;
  declare itemSize?:
    number | ((item: WarDataListItem, index: number) => number);
  declare estimatedItemSize: number;
  declare sizeMode: WarDataListSizeMode;
  declare itemClass?: (item: WarDataListItem, index: number) => string;
  declare itemStyle?: (
    item: WarDataListItem,
    index: number,
  ) => Record<string, string>;
  declare itemAttributes?: (
    item: WarDataListItem,
    index: number,
  ) => Record<string, string>;
  declare itemState?: (
    item: WarDataListItem,
    index: number,
  ) => string | undefined;
  declare layout: WarDataListLayoutName;
  declare defaultLayout?: WarDataListLayoutName;
  declare gridOptions: WarDataListGridOptions;
  declare masonryOptions: WarDataListMasonryOptions;
  declare cardTemplate?: WarDataListItemTemplate;
  declare mediaAspectRatio: number;
  declare mediaLoading: WarDataListMediaLoading;
  declare mediaFallback?: WarDataListTemplateResult | string;
  declare templates?: Record<string, WarDataListTemplateDefinition>;
  declare templateSelector?: (
    item: WarDataListItem,
    index: number,
  ) => string | undefined;
  declare responsiveLayout?: WarDataListResponsiveLayout;
  declare layoutToggle?: WarDataListLayoutToggle;
  declare layoutTemplates?: Record<string, WarDataListItemTemplate>;
  declare layoutPrecedence: 'user' | 'responsive' | 'property';
  declare stateStorage?: WarDataListStateStorage;
  declare transitions?: WarDataListTransitions;
  declare keyboardNavigation: boolean;
  declare wrapNavigation: boolean;
  focusedKey?: WarDataListKey;
  private hostWidth = 0;
  private userLayout?: WarDataListLayoutName;
  private appliedLayout?: WarDataListLayoutName;
  private appliedDirection?: 'ltr' | 'rtl';
  private lastColumns = 0;
  private sizes = new Map<WarDataListKey, number>();
  private resizer?: ResizeObserver;
  declare itemKey?: WarDataListAccessor;
  declare itemTemplate?: WarDataListItemTemplate;
  declare emptyTemplate:
    WarDataListTemplateResult | string | WarDataListEmptyTemplate;
  declare textField: WarDataListAccessor;
  declare valueField: WarDataListAccessor;
  declare descriptionField?: WarDataListAccessor;
  declare ariaLabelField?: WarDataListAccessor;
  declare trackingMode: WarDataListTrackingMode;
  declare observeMutations: boolean;
  declare observationDepth: number;
  declare animateChanges: boolean;
  declare announceChanges: boolean;
  declare diffStrategy: WarDataListDiffStrategy;
  declare selectedKeys: WarDataListKey[];
  readonly renderCount = new Map<WarDataListKey, number>();
  declare dataSource?: WarDataListSource;
  declare dataProvider?: WarDataListProvider;
  declare loadingTemplate:
    WarDataListTemplateResult | string | WarDataListSkeletonTemplate;
  declare errorTemplate?: WarDataListErrorTemplate;
  declare loadingDelay: number;
  declare timeout: number;
  declare retryPolicy?: WarDataListRetryPolicy;
  declare keepStaleOnError: boolean;
  declare cancelPolicy: WarDataListCancelPolicy;
  declare patchMode: boolean;
  declare patchUpsert: boolean;
  declare start: number;
  declare count: number;
  declare sort: unknown;
  declare filter: unknown;
  declare cursor: unknown;
  total?: number;
  nextCursor: unknown;
  hasMore?: boolean;
  dataState: WarDataListState = 'idle';
  declare loadMode: WarDataListLoadMode;
  declare loadThreshold: number;
  declare pageSize: number;
  declare loadMoreTemplate?: WarDataListTemplateResult | string;
  private loadingMore = false;
  private moreFailed = false;
  private fillCount = 0;
  private moreAnnouncement = '';
  declare mode: WarDataListMode;
  declare autoThreshold: number;
  declare clientSort?: WarDataListClientSort;
  declare clientFilter?: WarDataListClientFilter;
  /** Mode currently in effect; differs from `mode` only while `auto` resolves. */
  activeMode: 'client' | 'server' = 'server';
  private modeSettled = false;
  declare virtualize: boolean;
  declare cache?: WarDataListCacheOptions;
  /** Rows requested on each side of the window; setting it enables range loading with `virtualize`. */
  declare rangeBuffer?: number;
  declare pageCacheSize: number;
  declare placeholderTemplate?: WarDataListTemplateResult | string;
  declare scrollDebounce: number;
  private rangeLoader?: WarDataListRangeLoader;
  private rangeTimer?: ReturnType<typeof setTimeout>;
  declare preserveState: WarDataListPreserveState;
  declare scrollAnchor: WarDataListScrollAnchor;
  private snapshot?: ViewSnapshot;
  private lastUserScroll = -Infinity;
  private restoring = false;
  declare pendingTemplate?: WarDataListTemplateResult | string;
  /** Keys with an optimistic mutation still in flight. */
  readonly pendingKeys = new Set<WarDataListKey>();
  private mutationQueues = new Map<WarDataListKey, Promise<unknown>>();
  private cacheStore?: WarDataListCache;
  private latestRun?: RequestRun;
  /** True while a stale cache entry is refreshed in the background. */
  revalidating = false;
  declare viewportStart: number;
  declare viewportCount: number;

  constructor() {
    super();
    this.emptyTemplate = 'No items';
    this.stickyHeader = false;
    this.stickyFooter = false;
    this.dividers = 'none';
    this.dividerInset = 0;
    this.emptyReason = '';
    this.loading = false;
    this.skeletonCount = 0;
    this.skeletonShape = 'line';
    this.errorPlacement = 'replace';
    this.estimatedItemSize = 48;
    this.sizeMode = 'variable';
    this.gridOptions = {};
    this.masonryOptions = {};
    this.mediaAspectRatio = 16 / 9;
    this.mediaLoading = 'lazy';
    this.layoutPrecedence = 'user';
    this.keyboardNavigation = true;
    this.wrapNavigation = false;
    this.textField = 'text';
    this.valueField = 'value';
    this.trackingMode = 'immutable';
    this.observeMutations = false;
    this.observationDepth = 4;
    this.animateChanges = false;
    this.announceChanges = false;
    this.diffStrategy = 'reference';
    this.selectedKeys = [];
    this.loadingTemplate = 'Loading';
    this.loadingDelay = 200;
    this.timeout = 0;
    this.keepStaleOnError = false;
    this.cancelPolicy = 'latest';
    this.patchMode = false;
    this.patchUpsert = false;
    this.start = 0;
    this.count = 50;
    this.loadMode = 'none';
    this.loadThreshold = 5;
    this.pageSize = 0;
    this.mode = 'server';
    this.autoThreshold = 1000;
    this.virtualize = false;
    this.pageCacheSize = 3;
    this.scrollDebounce = 0;
    this.preserveState = { scroll: true, focus: true, selection: true };
    this.scrollAnchor = 'key';
    this.viewportStart = 0;
    this.viewportCount = 30;
  }

  get items(): WarDataListItem[] {
    if (
      this.trackingMode !== 'mutable' ||
      !this.observeMutations ||
      Object.isFrozen(this.rawItems)
    )
      return this.rawItems;
    if (!this.proxyItems || this.proxyDepth !== this.observationDepth) {
      this.proxyDepth = this.observationDepth;
      const proxies = new WeakMap<object, object>();
      const wrap = (value: object, depth: number): object => {
        if (depth > this.observationDepth || Object.isFrozen(value))
          return value;
        const existing = proxies.get(value);
        if (existing) return existing;
        const proxy = new Proxy(value, {
          get: (target, key, receiver): unknown => {
            const result: unknown = Reflect.get(target, key, receiver);
            const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
            if (
              descriptor &&
              !descriptor.configurable &&
              'writable' in descriptor &&
              !descriptor.writable
            )
              return result;
            return result && typeof result === 'object'
              ? wrap(result, depth + 1)
              : result;
          },
          set: (target, key, value: unknown) => {
            const changed = Reflect.get(target, key) !== value;
            const ok = Reflect.set(target, key, value);
            if (ok && changed && this.observeMutations) this.refresh();
            return ok;
          },
          deleteProperty: (target, key) => {
            const ok = Reflect.deleteProperty(target, key);
            if (ok && this.observeMutations) this.refresh();
            return ok;
          },
        });
        proxies.set(value, proxy);
        return proxy;
      };
      this.proxyItems = wrap(this.rawItems, 0) as WarDataListItem[];
    }
    return this.proxyItems;
  }
  set items(value: WarDataListItem[] | WarDataListSource) {
    if (!Array.isArray(value)) {
      this.sourceFromItems = value;
      this.requestUpdate('items');
      return;
    }
    if (value === this.rawItems || value === this.proxyItems) {
      this.checkMutations();
      return;
    }
    if (this.sourceFromItems) {
      this.cancel('superseded');
      this.state('idle');
    }
    this.sourceFromItems = undefined;
    this.setItems(value);
  }

  private event(name: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    this.emit(
      name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
      detail,
    );
  }
  private setItems(items: WarDataListItem[]): void {
    this.rawItems = items;
    this.proxyItems = undefined;
    this.dirty = true;
    this.hasSnapshot = true;
    this.requestUpdate('items');
  }
  /** Reads a dotted path, bracket-quoted property, or function; errors yield empty text. */
  fieldAccessor(
    item: WarDataListItem,
    accessor: WarDataListAccessor | undefined,
    index = 0,
  ): unknown {
    try {
      if (typeof accessor === 'function') return accessor(item, index) ?? '';
      if (!accessor) return '';
      const parts = [
        ...accessor.matchAll(
          /([^.[\]]+)|\[\s*(?:"([^"]*)"|'([^']*)'|(\d+))\s*\]/g,
        ),
      ].map((match) => match[1] ?? match[2] ?? match[3] ?? match[4] ?? '');
      let value: unknown = item;
      for (const part of parts) {
        if (
          value == null ||
          (typeof value !== 'object' && typeof value !== 'string')
        )
          return '';
        value = (Object(value) as Record<string, unknown>)[part];
      }
      return value ?? '';
    } catch (error) {
      if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV)
        console.warn('WarDataList accessor failed', error);
      return '';
    }
  }
  getKey(
    item: WarDataListItem,
    index = this.rawItems.indexOf(item),
  ): WarDataListKey {
    if (isPlaceholder(item)) return `placeholder-${item.__placeholder}`;
    if (this.itemKey === undefined) return index;
    const key = this.fieldAccessor(item, this.itemKey, index);
    return typeof key === 'number' || typeof key === 'string' ? key : index;
  }
  getItemByKey(key: WarDataListKey): WarDataListItem {
    return this.rawItems.find(
      (item, index) => this.getKey(item, index) === key,
    );
  }
  /**
   * Re-runs the data source and restores scroll, focus and selection by key.
   * Without a source it only re-renders every row. A refresh during active
   * user scrolling waits until scrolling is idle.
   */
  refresh(options?: { preserve?: WarDataListPreserveState }): void {
    const hasSource = !!(
      this.dataProvider ??
      this.dataSource ??
      this.sourceFromItems
    );
    if (!hasSource) {
      this.forceAll = true;
      this.dirty = true;
      this.requestUpdate();
      return;
    }
    const idle = 150 - (Date.now() - this.lastUserScroll);
    if (idle > 0) {
      setTimeout(() => this.refresh(options), idle);
      return;
    }
    this.captureState(options?.preserve);
    this.load();
  }
  /** Clears the cache, then refreshes. */
  reload(): void {
    this.cacheStore?.invalidate();
    this.refresh();
  }
  private get rangeMode(): boolean {
    return (
      this.virtualize && this.rangeBuffer !== undefined && !!this.dataProvider
    );
  }
  private initRange(): void {
    this.rangeLoader?.clear();
    const provider = this.dataProvider!;
    const size = this.pageSize || this.count;
    this.total = undefined;
    this.rangeLoader = new WarDataListRangeLoader({
      pageSize: size,
      pageCacheSize: this.pageCacheSize,
      fetchPage: async (page, signal) => {
        const request: WarDataListRequest = {
          start: page * size,
          count: size,
          sort: this.sort,
          filter: this.filter,
          cursor: undefined,
          signal,
        };
        this.event('dataRequest', { request, attempt: 1 });
        const result = await (typeof provider === 'function'
          ? provider(request)
          : provider.getData(request));
        const response = this.validateResponse(result, size);
        if (response.total !== undefined && response.total !== this.total) {
          this.total = response.total;
          queueMicrotask(() => this.syncRange(true));
        }
        this.event('dataLoad', { request, response, attempt: 1 });
        return response;
      },
      onChange: () => {
        this.syncRange(false);
        this.state('ready');
      },
      onError: (error) => {
        this.loadError = error;
        this.state('error');
      },
    });
    this.state('loading');
    this.syncRange(true);
  }
  /** Moves the window so `index` is its first row; unloaded rows show placeholders at once. */
  jumpTo(index: number): void {
    const max = Math.max(
      0,
      (this.total ?? this.viewportCount) - this.viewportCount,
    );
    this.viewportStart = Math.max(0, Math.min(max, Math.trunc(index) || 0));
  }
  private scheduleRange(): void {
    this.syncRange(false);
    clearTimeout(this.rangeTimer);
    this.rangeTimer = setTimeout(
      () => this.syncRange(true),
      this.scrollDebounce,
    );
  }
  /** Rebuilds the window rows and optionally requests the pages that cover it. */
  private syncRange(fetch: boolean): void {
    const loader = this.rangeLoader;
    if (!loader) return;
    const total = this.total ?? this.viewportCount;
    if (fetch)
      loader.request(
        this.viewportStart,
        this.viewportCount,
        this.rangeBuffer ?? 0,
        total,
      );
    const end = Math.min(total, this.viewportStart + this.viewportCount);
    const window: WarDataListItem[] = [];
    for (let i = this.viewportStart; i < end; i++)
      window.push(loader.isLoaded(i) ? loader.itemAt(i) : { __placeholder: i });
    this.setItems(window);
  }
  private listElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? null;
  }
  private captureState(override?: WarDataListPreserveState): void {
    const preserve = { ...this.preserveState, ...override };
    const list = this.listElement();
    const snapshot: ViewSnapshot = {
      scrollTop: list?.scrollTop ?? 0,
      anchorOffset: 0,
      focusKey:
        this.shadowRoot?.activeElement?.getAttribute('role') === 'listitem'
          ? this.focusedKey
          : undefined,
      focusIndex: this.rows.findIndex((row) => row.key === this.focusedKey),
      selected: [...this.selectedKeys],
      preserve,
    };
    if (list && this.scrollAnchor === 'key') {
      for (const element of list.querySelectorAll<HTMLElement>(
        '[role="listitem"]',
      )) {
        if (element.offsetTop + element.offsetHeight > list.scrollTop) {
          const row = this.rows[Number(element.dataset.index)];
          snapshot.anchorKey = row?.key;
          snapshot.anchorOffset = element.offsetTop - list.scrollTop;
          break;
        }
      }
    }
    this.snapshot = snapshot;
  }
  private applySnapshot(): void {
    const snapshot = this.snapshot;
    if (!snapshot) return;
    this.snapshot = undefined;
    const present = new Set(this.rows.map((row) => row.key));
    const detail: WarDataListStateRestore = {
      restoredKeys: [],
      droppedKeys: [],
      focusMoved: false,
    };
    if (snapshot.preserve.selection !== false) {
      detail.restoredKeys = snapshot.selected.filter((key) => present.has(key));
      detail.droppedKeys = snapshot.selected.filter((key) => !present.has(key));
      this.selectedKeys = detail.restoredKeys;
    }
    const list = this.listElement();
    if (list && snapshot.preserve.scroll !== false) {
      this.restoring = true;
      const anchor =
        snapshot.anchorKey === undefined
          ? undefined
          : this.rows.findIndex((row) => row.key === snapshot.anchorKey);
      const element =
        anchor !== undefined && anchor >= 0
          ? list.querySelector<HTMLElement>(`[data-index="${anchor}"]`)
          : null;
      list.scrollTop = element
        ? element.offsetTop - snapshot.anchorOffset
        : snapshot.scrollTop;
      detail.scrollTop = list.scrollTop;
      setTimeout(() => {
        this.restoring = false;
      }, 0);
    }
    if (snapshot.preserve.focus !== false && snapshot.focusKey !== undefined) {
      let index = this.rows.findIndex((row) => row.key === snapshot.focusKey);
      if (index < 0 && this.rows.length) {
        index = Math.max(
          0,
          Math.min(this.rows.length - 1, snapshot.focusIndex),
        );
        detail.focusMoved = true;
        this.announcement =
          'The focused item was removed, focus moved to a neighbour';
        this.announcementAt = Date.now();
      }
      if (index >= 0) {
        detail.focusKey = this.rows[index]?.key;
        this.focusedKey = detail.focusKey;
        this.shadowRoot
          ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
          ?.focus({ preventScroll: true });
      }
    }
    this.event('stateRestore', detail);
  }
  refreshItem(key: WarDataListKey): void {
    this.forced.add(key);
    this.dirty = true;
    this.requestUpdate();
  }
  private checksum(item: unknown): string | undefined {
    try {
      return JSON.stringify(item);
    } catch {
      return undefined;
    }
  }
  private checkMutations(): void {
    if (
      this.trackingMode !== 'immutable' ||
      !(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV
    )
      return;
    if (
      this.rows
        .slice(0, 20)
        .some((row) => row.checksum !== this.checksum(row.item))
    ) {
      console.warn(
        'WarDataList immutable mode requires new item and array references.',
      );
    }
  }
  protected override willUpdate(changes: PropertyValues): void {
    this.layoutWillUpdate(changes);
    if (changes.has('mode') && this.hasUpdated) this.switchMode();
    else if (changes.has('mode'))
      this.activeMode = this.mode === 'client' ? 'client' : 'server';
    if (changes.has('cache') || changes.has('dataProvider'))
      this.cacheStore = this.cache
        ? new WarDataListCache(this.cache)
        : undefined;
    const query = ['start', 'count', 'sort', 'filter', 'cursor'].some((name) =>
      changes.has(name),
    );
    const localQuery =
      this.activeMode === 'client' && this.hasSnapshot && !!this.dataProvider;
    if (query && localQuery) this.dirty = true;
    if (
      query &&
      this.loadMode !== 'none' &&
      this.dataProvider &&
      !changes.has('start') &&
      !changes.has('cursor')
    ) {
      this.rawItems = [];
      this.proxyItems = undefined;
      this.hasSnapshot = false;
      this.fillCount = 0;
    }
    if (this.rangeMode) {
      if (
        changes.has('dataProvider') ||
        changes.has('rangeBuffer') ||
        changes.has('pageCacheSize') ||
        changes.has('sort') ||
        changes.has('filter') ||
        changes.has('virtualize')
      )
        this.initRange();
      else if (changes.has('viewportStart') || changes.has('viewportCount'))
        this.scheduleRange();
    } else if (
      changes.has('dataSource') ||
      changes.has('dataProvider') ||
      (changes.has('items') && this.sourceFromItems) ||
      (this.dataProvider && query && !localQuery)
    ) {
      if (changes.has('dataProvider')) this.modeSettled = false;
      if (
        this.hasSnapshot &&
        this.hasUpdated &&
        !this.snapshot &&
        (changes.has('dataSource') || changes.has('dataProvider'))
      )
        this.captureState();
      this.load();
    }
    if (
      this.activeMode === 'client' &&
      !this.dataProvider &&
      (query || changes.has('clientSort') || changes.has('clientFilter'))
    )
      this.dirty = true;
    const presentation = [
      'textField',
      'descriptionField',
      'itemTemplate',
      'itemKey',
      'itemSlots',
      'cardTemplate',
      'templates',
      'templateSelector',
      'layoutTemplates',
      'layout',
      'defaultLayout',
      'responsiveLayout',
      'mediaFallback',
      'mediaAspectRatio',
      'mediaLoading',
    ];
    if (presentation.some((name) => changes.has(name))) {
      this.forceAll = true;
      this.dirty = true;
    }
    if (this.dirty) this.reconcile();
    else this.checkMutations();
  }
  private reconcile(): void {
    const previous = this.byKey;
    const next = new Map<WarDataListKey, Row>();
    const diff: WarDataListDiff = {
      inserted: [],
      updated: [],
      removed: [],
      moved: [],
    };
    this.restoreFocus =
      this.shadowRoot?.activeElement?.getAttribute('role') === 'listitem';
    this.rows = this.viewItems().map((item, index) => {
      const key = this.getKey(item, index);
      const duplicate = next.get(key);
      if (duplicate)
        this.event('keyCollision', {
          key,
          indices: [duplicate.index, index],
          firstIndex: duplicate.index,
          secondIndex: index,
        });
      const old = duplicate ? undefined : previous.get(key);
      const row: Row = {
        key,
        token: old?.token ?? {},
        item,
        index,
        content: old?.content,
        ctxKey: old?.ctxKey,
        checksum: old?.checksum,
      };
      const changed =
        !old ||
        old.item !== item ||
        this.forceAll ||
        this.forced.has(key) ||
        (this.diffStrategy === 'shallow' &&
          old.checksum !== this.checksum(item));
      if (!duplicate) {
        if (!old) diff.inserted.push(key);
        else {
          if (changed) diff.updated.push(key);
          if (old.index !== index)
            diff.moved.push({ key, from: old.index, to: index });
        }
        next.set(key, row);
      }
      if (changed || old?.index !== index) row.content = undefined;
      if (
        (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV ||
        this.diffStrategy === 'shallow'
      )
        row.checksum = this.checksum(item);
      return row;
    });
    for (const key of previous.keys())
      if (!next.has(key)) {
        diff.removed.push(key);
        this.renderCount.delete(key);
      }
    this.byKey = next;
    this.lastDiff = diff;
    this.dirty = false;
    this.forceAll = false;
    this.forced.clear();
    this.event('itemsChange', { items: this.rawItems, diff });
    if (
      this.announceChanges &&
      (!this.patchMode || Date.now() - this.announcementAt >= 5000)
    ) {
      this.announcement = `${diff.inserted.length} added, ${diff.updated.length} updated, ${diff.removed.length} removed`;
      this.announcementAt = Date.now();
    }
  }
  /** Client mode filters then sorts the loaded items locally; server mode never does. */
  private viewItems(): WarDataListItem[] {
    if (
      this.activeMode !== 'client' ||
      (!this.dataProvider && this.mode !== 'client')
    )
      return this.rawItems;
    let result = this.rawItems;
    if (this.filter !== undefined && this.filter !== '' && this.filter !== null)
      result = this.clientFilter
        ? this.clientFilter(result, this.filter)
        : result.filter((item, index) =>
            String(
              typeof item === 'object'
                ? this.fieldAccessor(item, this.textField, index)
                : item,
            )
              .toLowerCase()
              .includes(String(this.filter).toLowerCase()),
          );
    const sort = this.sort as
      { field?: string; direction?: string } | undefined;
    if (this.clientSort) return this.clientSort([...result], this.sort);
    if (sort?.field) {
      const sign = sort.direction === 'desc' ? -1 : 1;
      result = [...result].sort((a, b) => {
        const x = this.fieldAccessor(a, sort.field, 0);
        const y = this.fieldAccessor(b, sort.field, 0);
        return (
          sign *
          (typeof x === 'number' && typeof y === 'number'
            ? x - y
            : String(x).localeCompare(String(y)))
        );
      });
    }
    return result;
  }
  private setMode(mode: 'client' | 'server', reason: string): void {
    const previous = this.activeMode;
    this.activeMode = mode;
    if (previous !== mode) this.event('modeChange', { mode, previous, reason });
  }
  private switchMode(): void {
    const target = this.mode === 'auto' ? this.activeMode : this.mode;
    if (this.mode === 'auto') this.modeSettled = false;
    this.setMode(target, 'mode');
    if (this.dataProvider) {
      this.cancel('superseded');
      this.load();
    } else this.dirty = true;
  }
  private context(row: Row): WarDataListTemplateContext {
    return {
      item: row.item,
      index: row.index,
      first: row.index === 0,
      last: row.index === this.rows.length - 1,
      even: row.index % 2 === 0,
      odd: row.index % 2 === 1,
      layout: this.currentLayout(),
    };
  }
  private content(row: Row): WarDataListTemplateResult | string {
    if (isPlaceholder(row.item))
      return (
        this.placeholderTemplate ??
        html`<span class="placeholder">Loading</span>`
      );
    const ctxKey = `${row.index === 0}${row.index === this.rows.length - 1}${row.index % 2}`;
    if (row.content === undefined || row.ctxKey !== ctxKey) {
      row.ctxKey = ctxKey;
      this.renderCount.set(row.key, (this.renderCount.get(row.key) ?? 0) + 1);
      try {
        row.content = this.templateFor(row, this.context(row));
      } catch (error) {
        this.event('templateError', { key: row.key, index: row.index, error });
        row.content = html`<span class="template-error"
          >${this.label(row)}</span
        >`;
      }
    }
    return row.content;
  }
  private templateFor(
    row: Row,
    ctx: WarDataListTemplateContext,
  ): WarDataListTemplateResult | string {
    const layout = this.currentLayout();
    const chosen = this.templateSelector?.(row.item, row.index);
    const definition =
      chosen === undefined ? undefined : this.templates?.[chosen];
    if (
      definition &&
      (!definition.layouts || definition.layouts.includes(layout))
    )
      return definition.render(row.item, row.index, ctx);
    const byLayout = this.layoutTemplates?.[layout];
    if (byLayout) return byLayout(row.item, row.index, ctx);
    if (layout !== 'list' && this.cardTemplate)
      return this.cardTemplate(row.item, row.index, ctx);
    if (this.itemTemplate) return this.itemTemplate(row.item, row.index, ctx);
    if (this.itemSlots) return this.slotContent(row, layout !== 'list');
    return html`${this.label(row)}${this.descriptionField ? html`<span class="description">${this.fieldAccessor(row.item, this.descriptionField, row.index)}</span>` : nothing}`;
  }
  private failedMedia = new Set<WarDataListKey>();
  private slotValue(row: Row, name: keyof WarDataListItemSlots): unknown {
    const accessor = this.itemSlots?.[name];
    return accessor === undefined
      ? undefined
      : this.fieldAccessor(row.item, accessor, row.index);
  }
  private picture(value: unknown, row: Row, cls: string) {
    const text = String(value);
    if (/^(https?:|\/|data:image)/.test(text))
      return this.failedMedia.has(row.key)
        ? (this.mediaFallback ??
            html`<span
              class="fallback"
              role="img"
              aria-label="Image unavailable"
            ></span>`)
        : html`<img
            class=${cls}
            src=${text}
            alt=""
            loading=${this.mediaLoading}
            @error=${() => {
              this.failedMedia.add(row.key);
              row.content = undefined;
              this.requestUpdate();
            }}
          />`;
    return html`<span class=${cls}>${text}</span>`;
  }
  private slotContent(row: Row, card: boolean): WarDataListTemplateResult {
    const avatar = this.slotValue(row, 'avatar');
    const media = this.slotValue(row, 'media');
    const title = this.slotValue(row, 'title') ?? this.label(row);
    const subtitle = this.slotValue(row, 'subtitle');
    const meta = this.slotValue(row, 'meta');
    const actions = this.slotValue(row, 'actions');
    const list = Array.isArray(actions)
      ? actions
      : actions === undefined
        ? []
        : [actions];
    return html`${media === undefined ? nothing : html`<div class="slot media" part="media" style=${styleMap({ 'aspect-ratio': String(this.mediaAspectRatio) })}>${this.picture(media, row, 'media-img')}</div>`}${avatar === undefined || card ? nothing : html`<div class="slot avatar" part="avatar">${this.picture(avatar, row, 'avatar-img')}</div>`}
      <div class="slot body">
        <div class="slot title" part="title">${String(title)}</div>
        ${subtitle === undefined ? nothing : html`<div class="slot subtitle" part="subtitle">${String(subtitle)}</div>`}
      </div>
      ${meta === undefined ? nothing : html`<div class="slot meta" part="meta">${String(meta)}</div>`}${
        list.length
          ? html`<div class="slot actions" part="actions">
              ${list.map((action) => {
                const id =
                  typeof action === 'object' && action
                    ? String((action as { id?: unknown }).id ?? '')
                    : String(action);
                const label =
                  typeof action === 'object' && action
                    ? String((action as { label?: unknown }).label ?? id)
                    : String(action);
                return html`<button
                  type="button"
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    this.event('itemAction', {
                      key: row.key,
                      item: row.item,
                      index: row.index,
                      action: id,
                    });
                  }}
                >
                  ${label}
                </button>`;
              })}
            </div>`
          : nothing
      }`;
  }
  private label(row: Row): string {
    return String(
      typeof row.item === 'object'
        ? this.fieldAccessor(row.item, this.textField, row.index)
        : (row.item ?? ''),
    );
  }
  protected override updated(): void {
    this.layoutUpdated();
    if (this.snapshot && this.dataState === 'ready' && this.runs.size === 0)
      this.applySnapshot();
    if (
      this.loadMode === 'scroll' &&
      this.dataState === 'ready' &&
      this.hasMore !== false &&
      !this.loadingMore &&
      this.fillCount < 10
    ) {
      const list = this.listElement();
      if (
        list &&
        list.clientHeight > 0 &&
        list.scrollHeight <= list.clientHeight
      ) {
        this.fillCount += 1;
        this.loadMore();
      }
    }
    if (this.restoreFocus && this.focusedKey !== undefined) {
      const index = this.rows.findIndex((row) => row.key === this.focusedKey);
      this.shadowRoot
        ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
        ?.focus({ preventScroll: true });
    }
    this.restoreFocus = false;
  }
  private keyboard(event: KeyboardEvent, row: Row): void {
    if (!this.keyboardNavigation) return;
    if (event.target !== event.currentTarget) return;
    const layout = this.currentLayout();
    if (layout !== 'list' || this.wrapNavigation) {
      const columns = layout === 'list' ? 1 : this.columns();
      const strategy = getLayoutStrategy(layout);
      const target =
        strategy?.navigate?.(row.index, event.key, columns, this.rows.length) ??
        navigateIndex(
          row.index,
          event.key,
          columns,
          this.rows.length,
          this.wrapNavigation,
          this.direction === 'rtl',
        );
      const simpleList =
        layout === 'list' && !this.virtualize && !this.rangeMode;
      if (target !== undefined && (layout !== 'list' || simpleList)) {
        event.preventDefault();
        this.focusIndex(target);
        return;
      }
    }
    const delta =
      event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (delta || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const index =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? this.rows.length - 1
            : Math.max(0, Math.min(this.rows.length - 1, row.index + delta));
      if (this.rangeMode && delta) {
        const target = row.index + delta;
        if (target < 0 || target >= this.rows.length) {
          this.jumpTo(this.viewportStart + delta);
          const edge = delta > 0 ? this.rows.length - 1 : 0;
          void this.updateComplete.then(() =>
            this.shadowRoot
              ?.querySelector<HTMLElement>(`[data-index="${edge}"]`)
              ?.focus(),
          );
          return;
        }
      }
      if (this.virtualize && !this.rangeMode)
        this.viewportStart = Math.max(
          0,
          index - Math.floor(this.viewportCount / 2),
        );
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
          ?.focus(),
      );
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.event('itemActivate', {
        key: row.key,
        item: row.item,
        index: row.index,
      });
      this.selectedKeys = [row.key];
      this.event('valueChange', {
        value: this.fieldAccessor(row.item, this.valueField, row.index),
        key: row.key,
      });
    }
  }
  /** The layout in effect after controlled, user and responsive sources. */
  currentLayout(): WarDataListLayoutName {
    const responsive = this.responsiveLayout
      ? responsiveLayoutFor(
          this.hostWidth,
          this.responsiveLayout,
          this.layout ?? this.defaultLayout ?? 'list',
        )
      : undefined;
    const base = this.layout ?? this.defaultLayout ?? 'list';
    if (this.layoutPrecedence === 'property' && this.layout !== undefined)
      return this.layout;
    if (this.layoutPrecedence === 'responsive')
      return responsive ?? this.userLayout ?? base;
    return this.userLayout ?? responsive ?? base;
  }
  getLayout(): WarDataListLayoutName {
    return this.currentLayout();
  }
  setLayout(
    layout: WarDataListLayoutName,
    reason: WarDataListLayoutReason = 'api',
  ): void {
    if (this.layout !== undefined) {
      this.event('layoutChange', {
        previous: this.currentLayout(),
        layout,
        reason,
        controlled: true,
      });
      return;
    }
    this.layoutReason = reason;
    this.userLayout = layout;
    this.persist();
    this.requestUpdate();
  }
  currentDensity(): WarDataListDensity {
    return (
      this.density ?? this.userDensity ?? this.defaultDensity ?? 'comfortable'
    );
  }
  setDensity(density: WarDataListDensity): void {
    if (this.density !== undefined) {
      this.event('densityChange', {
        previous: this.currentDensity(),
        density,
        controlled: true,
      });
      return;
    }
    this.userDensity = density;
    this.persist();
    this.requestUpdate();
  }
  private userDensity?: WarDataListDensity;
  private appliedDensity?: WarDataListDensity;
  private layoutReason: WarDataListLayoutReason = 'property';
  private transitionTimer?: ReturnType<typeof setTimeout>;
  private transitioning = false;
  private mutationWatch?: MutationObserver;
  private restored = false;
  private columns(): number {
    const layout = this.currentLayout();
    const strategy = getLayoutStrategy(layout);
    if (strategy?.measure)
      return strategy.measure(this.hostWidth, this.rows.length).columns;
    if (layout === 'masonry')
      return masonryColumns(this.hostWidth, this.masonryOptions);
    if (layout === 'grid') return gridColumns(this.hostWidth, this.gridOptions);
    return 1;
  }
  private storage():
    | {
        getItem(key: string): string | null;
        setItem(key: string, value: string): void;
      }
    | undefined {
    if (!this.stateStorage) return undefined;
    try {
      return this.stateStorage.adapter ?? globalThis.localStorage;
    } catch {
      return undefined;
    }
  }
  private persist(): void {
    const store = this.storage();
    if (!store || !this.stateStorage) return;
    try {
      store.setItem(
        this.stateStorage.key,
        JSON.stringify({ layout: this.userLayout, density: this.userDensity }),
      );
    } catch {
      /* storage may be full or blocked */
    }
  }
  private restoreLayoutState(): void {
    const store = this.storage();
    if (!store || !this.stateStorage || this.restored) return;
    this.restored = true;
    let saved: { layout?: string; density?: WarDataListDensity } = {};
    try {
      saved = JSON.parse(
        store.getItem(this.stateStorage.key) ?? '{}',
      ) as typeof saved;
    } catch {
      saved = {};
    }
    const densities = ['compact', 'comfortable', 'spacious'];
    if (typeof saved.layout === 'string' && this.layout === undefined) {
      this.layoutReason = 'restore';
      this.userLayout = saved.layout;
    }
    if (
      saved.density &&
      densities.includes(saved.density) &&
      this.density === undefined
    )
      this.userDensity = saved.density;
    this.event('stateRestored', {
      layout: this.userLayout,
      density: this.userDensity,
    });
  }
  private layoutWillUpdate(changes: PropertyValues): void {
    if (changes.has('stateStorage')) {
      this.restored = false;
      this.restoreLayoutState();
    }
    if (changes.has('layout') && this.hasUpdated)
      this.layoutReason = 'property';
    if (
      changes.has('layout') ||
      changes.has('density') ||
      changes.has('responsiveLayout') ||
      changes.has('masonryOptions') ||
      changes.has('gridOptions')
    ) {
      this.forceAll = true;
      this.dirty = true;
    }
  }
  private layoutUpdated(): void {
    const layout = this.currentLayout();
    if (this.appliedLayout === undefined) this.appliedLayout = layout;
    else if (this.appliedLayout !== layout) {
      const previous = this.appliedLayout;
      this.appliedLayout = layout;
      const reason: WarDataListLayoutReason =
        this.layoutReason === 'api' ||
        this.layoutReason === 'user' ||
        this.layoutReason === 'restore'
          ? this.layoutReason
          : this.responsiveLayout &&
              this.layout === undefined &&
              this.userLayout === undefined
            ? 'responsive'
            : this.layoutReason;
      this.layoutReason = 'property';
      this.forceAll = true;
      this.dirty = true;
      this.requestUpdate();
      this.event('layoutChange', {
        previous,
        layout,
        reason,
      } satisfies WarDataListLayoutChange);
      this.runTransition(layout);
    }
    const density = this.currentDensity();
    if (this.appliedDensity === undefined) this.appliedDensity = density;
    else if (this.appliedDensity !== density) {
      const previous = this.appliedDensity;
      this.appliedDensity = density;
      this.event('densityChange', { previous, density });
    }
    const columns = this.columns();
    if (layout !== 'list' && this.lastColumns !== columns) {
      const previous = this.lastColumns;
      this.lastColumns = columns;
      if (previous !== 0)
        this.event('columnCountChange', { previous, columns });
    } else if (layout === 'list') this.lastColumns = 0;
    if (layout === 'masonry')
      this.event('layoutComplete', {
        layout,
        columns,
        count: this.rows.length,
      });
    const direction = this.direction;
    if (this.appliedDirection === undefined) this.appliedDirection = direction;
    else if (this.appliedDirection !== direction) {
      const previous = this.appliedDirection;
      this.appliedDirection = direction;
      this.event('directionChange', { previous, direction });
      this.requestUpdate();
    }
    this.applyItemAttributes();
    this.observeItems();
  }
  private runTransition(layout: WarDataListLayoutName): void {
    if (!this.transitions) return;
    const duration = this.transitions.duration ?? 200;
    const reduced = globalThis.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    clearTimeout(this.transitionTimer);
    this.transitioning = !reduced && duration > 0;
    this.requestUpdate();
    this.transitionTimer = setTimeout(
      () => {
        this.transitioning = false;
        this.requestUpdate();
        this.event('transitionEnd', { layout });
      },
      reduced ? 0 : duration,
    );
  }
  private applyItemAttributes(): void {
    if (!this.itemAttributes && !this.itemState) return;
    for (const element of this.shadowRoot?.querySelectorAll<HTMLElement>(
      '[role="listitem"]',
    ) ?? []) {
      const row = this.rows[Number(element.dataset.index)];
      if (!row || isPlaceholder(row.item)) continue;
      const attributes = this.itemAttributes?.(row.item, row.index) ?? {};
      for (const [name, value] of Object.entries(attributes))
        if (!/^(on|role$|aria-setsize|aria-posinset|data-index)/i.test(name))
          element.setAttribute(name, value);
      const state = this.itemState?.(row.item, row.index);
      if (state === undefined) element.removeAttribute('data-state');
      else element.setAttribute('data-state', state);
    }
  }
  private observeItems(): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.resizer ??= new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        const row = this.rows[Number(element.dataset.index)];
        if (!row) continue;
        const size = Math.round(entry.contentRect.height);
        const previous = this.sizes.get(row.key);
        if (previous === size) continue;
        this.sizes.set(row.key, size);
        changed = true;
        if (previous !== undefined)
          this.event('itemResized', {
            key: row.key,
            index: row.index,
            size,
            previous,
          });
      }
      if (changed && this.currentLayout() === 'masonry') this.requestUpdate();
    });
    this.resizer.disconnect();
    for (const element of this.shadowRoot?.querySelectorAll(
      '[role="listitem"]',
    ) ?? [])
      this.resizer.observe(element);
  }
  /** Re-reads every rendered item size and reports the ones that changed. */
  remeasure(): void {
    for (const element of this.shadowRoot?.querySelectorAll<HTMLElement>(
      '[role="listitem"]',
    ) ?? []) {
      const row = this.rows[Number(element.dataset.index)];
      if (!row) continue;
      const size = Math.round(element.getBoundingClientRect().height);
      const previous = this.sizes.get(row.key);
      this.sizes.set(row.key, size);
      if (previous !== size)
        this.event('itemResized', {
          key: row.key,
          index: row.index,
          size,
          previous,
        });
    }
    if (this.currentLayout() === 'masonry') this.requestUpdate();
  }
  private focusIndex(index: number): void {
    if (this.virtualize && !this.rangeMode)
      this.viewportStart = Math.max(
        0,
        index - Math.floor(this.viewportCount / 2),
      );
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
        ?.focus(),
    );
  }
  /** Moves keyboard focus to the item with the given key. */
  focusItem(key: WarDataListKey): boolean {
    const index = this.rows.findIndex((row) => row.key === key);
    if (index < 0) return false;
    this.focusIndex(index);
    return true;
  }
  private renderBody(
    row: Row,
    previous: Row | undefined,
    layout: WarDataListLayoutName,
  ) {
    const item = row.item;
    const placeholder = isPlaceholder(item);
    const sizeValue =
      typeof this.itemSize === 'function'
        ? this.itemSize(item, row.index)
        : this.itemSize;
    const styles: Record<string, string> = {
      ...(placeholder ? {} : this.itemStyle?.(item, row.index)),
    };
    if (typeof sizeValue === 'number' && this.sizeMode === 'fixed') {
      styles['block-size'] = `${sizeValue}px`;
      styles['overflow'] = 'hidden';
    } else if (this.sizeMode === 'variable' && layout === 'list')
      styles['contain-intrinsic-block-size'] =
        `auto ${this.estimatedItemSize}px`;
    const strategy = getLayoutStrategy(layout);
    if (strategy?.place) {
      const spot = strategy.place(row.index, this.columns());
      styles['grid-column'] = String(spot.column + 1);
      styles['grid-row'] = String(spot.row + 1);
    }
    const custom = placeholder ? '' : (this.itemClass?.(item, row.index) ?? '');
    const changed =
      this.animateChanges &&
      (this.lastDiff.inserted.includes(row.key) ||
        this.lastDiff.updated.includes(row.key) ||
        this.lastDiff.moved.some((move) => move.key === row.key));
    const animated =
      this.transitioning &&
      row.index < (this.transitions?.maxAnimatedItems ?? 50);
    const divider =
      previous && layout === 'list' && this.dividers !== 'none' && !placeholder
        ? this.dividers === 'custom' && this.dividerTemplate
          ? html`<div class="divider custom" aria-hidden="true">
              ${this.dividerTemplate({ previous: previous.item, next: item })}
            </div>`
          : html`<div
              class=${`divider ${this.dividers}`}
              aria-hidden="true"
              style=${styleMap(this.dividers === 'inset' ? { 'margin-inline-start': `${this.dividerInset}px` } : {})}
            ></div>`
        : nothing;
    return html`${divider}
      <div
        role="listitem"
        class=${['item', changed ? 'changed' : '', animated ? 'animated' : '', custom].filter(Boolean).join(' ')}
        style=${styleMap(styles)}
        tabindex=${placeholder ? '-1' : '0'}
        data-index=${row.index}
        aria-label=${this.ariaLabelField ? String(this.fieldAccessor(item, this.ariaLabelField, row.index)) : this.label(row)}
        aria-busy=${String(this.pendingKeys.has(row.key) || placeholder)}
        aria-current=${this.selectedKeys.includes(row.key) ? 'true' : 'false'}
        aria-setsize=${this.total ?? (this.dataProvider ? -1 : this.rows.length)}
        aria-posinset=${(this.rangeMode ? this.viewportStart : this.start) + row.index + 1}
        @focus=${() => {
          this.focusedKey = row.key;
        }}
        @click=${(event: Event) => {
          if (
            event.target === event.currentTarget ||
            !(event.target as HTMLElement).closest?.(
              'button,a,input,select,textarea',
            )
          )
            this.event('itemActivate', {
              key: row.key,
              item,
              index: row.index,
            });
        }}
        @keydown=${(event: KeyboardEvent) => this.keyboard(event, row)}
      >
        ${this.content(row)}${this.pendingKeys.has(row.key) && this.pendingTemplate ? html`<span class="pending">${this.pendingTemplate}</span>` : nothing}
      </div>`;
  }
  private skeletons(layout: WarDataListLayoutName) {
    const count = this.skeletonCount || (this.loading ? 3 : 0);
    if (typeof this.loadingTemplate === 'function')
      return Array.from(
        { length: Math.max(1, count) },
        (_, index) =>
          html`<div class="skeleton" aria-hidden="true">
            ${(this.loadingTemplate as WarDataListSkeletonTemplate)({ index, layout })}
          </div>`,
      );
    if (!count) return [html`${this.loadingTemplate}`];
    return Array.from(
      { length: count },
      () =>
        html`<div class=${`skeleton ${this.skeletonShape}`} aria-hidden="true">
          <span class="bone avatar-bone"></span
          ><span class="bone line-bone"></span>
        </div>`,
    );
  }
  protected override render() {
    const layout = this.currentLayout();
    const strategy = getLayoutStrategy(layout);
    const visible =
      this.virtualize && !this.rangeMode
        ? this.rows.slice(
            this.viewportStart,
            this.viewportStart + this.viewportCount,
          )
        : this.rows;
    const errored = this.dataState === 'error' || this.error != null;
    const errorValue = this.error ?? this.loadError;
    const hideRows =
      errored && this.errorPlacement === 'replace' && !this.keepStaleOnError;
    const showSkeleton =
      (this.dataState === 'loading' && this.showLoading && !this.loadingMore) ||
      (this.loading && !this.rows.length);
    const retry = () => {
      this.event('retry', { error: errorValue });
      this.error = undefined;
      this.retry();
    };
    const errorView = errored
      ? html`<div role="alert" class=${`error ${this.errorPlacement}`}>
          ${this.errorTemplate?.(errorValue, retry) ?? html`${errorValue instanceof Error ? errorValue.message : 'Unable to load items'} <button @click=${retry}>Retry</button>`}
        </div>`
      : nothing;
    const context = {
      total: this.total ?? this.rows.length,
      visibleCount: visible.length,
      layout,
    };
    const columns = this.columns();
    const gap =
      layout === 'masonry' ? this.masonryOptions.gap : this.gridOptions.gap;
    const trackStyle: Record<string, string> =
      layout === 'list' && !strategy?.measure
        ? {}
        : {
            'grid-template-columns': `repeat(${columns}, minmax(0, 1fr))`,
            ...(gap === undefined ? {} : { gap: `${gap}px` }),
          };
    if (layout === 'grid' && this.gridOptions.tileAspectRatio)
      trackStyle['--_tile-ratio'] = String(this.gridOptions.tileAspectRatio);
    const empty =
      typeof this.emptyTemplate === 'function'
        ? this.emptyTemplate({
            reason:
              this.emptyReason || (this.filter ? 'no-results' : 'no-data'),
            query: this.filter,
          })
        : this.emptyTemplate;
    const bodyAt = (index: number) =>
      this.renderBody(visible[index]!, visible[index - 1], layout);
    let body: unknown;
    if (hideRows) body = nothing;
    else if (layout === 'masonry') {
      const heights = visible.map(
        (row) => this.sizes.get(row.key) ?? this.estimatedItemSize,
      );
      const placed = masonryPlace(
        heights,
        columns,
        this.masonryOptions.placement ?? 'shortest',
      );
      body = placed.map(
        (indices) =>
          html`<div class="mcol">
            ${repeat(indices, (index) => visible[index]!.token, bodyAt)}
          </div>`,
      );
    } else
      body = repeat(
        visible,
        (row) => row.token,
        (_row, index) => bodyAt(index),
      );
    const listRole =
      strategy?.role === 'grid'
        ? 'grid'
        : strategy?.role === 'none'
          ? 'presentation'
          : 'list';
    return html` ${(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV && this.itemKey === undefined ? html`<small>Index keys: set itemKey to preserve identity when reordering.</small>` : nothing}
      <div
        class="scroller"
        data-density=${this.currentDensity()}
        data-layout=${layout}
        data-sized=${this.sizeMode}
        style=${styleMap(this.transitions ? { '--_dur': `${this.transitions.duration ?? 200}ms`, '--_ease': this.transitions.easing ?? 'ease' } : {})}
        @scroll=${(event: Event) => this.onListScroll(event)}
      >
        ${this.headerTemplate ? html`<div class=${`header${this.stickyHeader ? ' sticky' : ''}`} id="header" part="header">${this.headerTemplate(context)}</div>` : nothing}
        ${errored && this.errorPlacement === 'banner' ? errorView : nothing}
        <div
          role=${listRole}
          class=${`list ${layout}`}
          style=${styleMap(trackStyle)}
          aria-label=${this.headerTemplate ? nothing : 'Items'}
          aria-labelledby=${this.headerTemplate ? 'header' : nothing}
          aria-busy=${String(this.dataState === 'loading' || (this.loading && !this.rows.length))}
          @scroll=${(event: Event) => this.onListScroll(event)}
        >
          ${showSkeleton ? html`<div role="status" class="skeletons"><span class="sr-only">Loading</span>${this.skeletons(layout)}</div>` : nothing}
          ${errored && this.errorPlacement === 'replace' ? errorView : nothing}
          ${errored && this.errorPlacement === 'inline' ? errorView : nothing}
          ${body}
          ${!this.rows.length && !showSkeleton && !errored ? html`<div class="empty">${empty}</div>` : nothing}
        </div>
        ${this.footerTemplate ? html`<div class=${`footer-template${this.stickyFooter ? ' sticky' : ''}`} part="footer">${this.footerTemplate(context)}</div>` : nothing}
      </div>
      ${
        this.loadMode === 'none'
          ? nothing
          : html`<div class="footer">
              ${this.loadingMore ? html`<div role="status">Loading more</div>` : nothing}
              ${this.moreFailed ? html`<div role="alert">Could not load more items. <button @click=${() => this.loadMore()}>Retry</button></div>` : nothing}
              ${this.hasMore === false && this.rows.length && !this.loadingMore ? html`<div role="status">End of list</div>` : nothing}
              ${this.hasMore !== false && !this.loadingMore && !this.moreFailed && this.rows.length ? html`<button class="load-more" @click=${() => this.loadMore()}>${this.loadMoreTemplate ?? 'Load more'}</button>` : nothing}
            </div>`
      }
      ${
        this.virtualize
          ? html`<button
                ?disabled=${this.viewportStart === 0}
                @click=${() => {
                  this.viewportStart = Math.max(
                    0,
                    this.viewportStart - this.viewportCount,
                  );
                }}
              >
                Previous items</button
              ><button
                ?disabled=${this.viewportStart + this.viewportCount >= (this.rangeMode ? (this.total ?? 0) : this.rows.length)}
                @click=${() => {
                  this.viewportStart += this.viewportCount;
                }}
              >
                Next items
              </button>`
          : nothing
      }
      ${this.layoutToggle ? html`<div class="toggle" role="group" aria-label="Layout">${this.layoutToggle.options.map((option) => html`<button type="button" aria-pressed=${String(option === layout)} @click=${() => this.setLayout(option, 'user')}>${option}</button>`)}</div>` : nothing}
      ${this.revalidating ? html`<span class="revalidating" role="status" aria-label="Refreshing in background"></span>` : nothing}
      <span class="sr-only" aria-live="polite">${this.announcement}</span>`;
  }

  private state(state: WarDataListState): void {
    if (this.dataState === state) return;
    const previous = this.dataState;
    this.dataState = state;
    this.event('dataStateChange', { previous, state });
    this.requestUpdate();
  }
  private cancel(reason: 'superseded' | 'manual' | 'unmount'): void {
    for (const run of this.runs) {
      run.controller.abort(reason);
      for (const cleanup of run.cleanups) cleanup();
      run.cleanups.clear();
      this.event('dataAbort', { reason });
    }
    this.runs.clear();
  }
  abortPending(): void {
    this.cancel('manual');
    this.state(this.hasSnapshot ? 'ready' : 'idle');
  }
  override disconnectedCallback(): void {
    this.resizer?.disconnect();
    this.resizer = undefined;
    this.mutationWatch?.disconnect();
    this.mutationWatch = undefined;
    this.hostWatch?.disconnect();
    this.hostWatch = undefined;
    clearTimeout(this.transitionTimer);
    this.cancel('unmount');
    super.disconnectedCallback();
  }
  private hostWatch?: ResizeObserver;
  override connectedCallback(): void {
    super.connectedCallback();
    this.restoreLayoutState();
    this.hostWidth = this.getBoundingClientRect?.().width ?? 0;
    if (typeof ResizeObserver !== 'undefined') {
      this.hostWatch = new ResizeObserver((entries) => {
        const width = Math.round(entries[0]?.contentRect.width ?? 0);
        if (width !== this.hostWidth) {
          this.hostWidth = width;
          this.requestUpdate();
        }
      });
      this.hostWatch.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      this.mutationWatch = new MutationObserver(() => this.requestUpdate());
      this.mutationWatch.observe(this, {
        attributes: true,
        attributeFilter: ['dir'],
      });
      this.mutationWatch.observe(this.ownerDocument.documentElement, {
        attributes: true,
        attributeFilter: ['dir'],
      });
    }
    if (
      this.hasUpdated &&
      (this.dataSource || this.dataProvider || this.sourceFromItems)
    )
      this.load();
  }
  retry(): void {
    this.cancel('superseded');
    this.load();
  }
  private load(append = false): void {
    const source = this.dataProvider ?? this.dataSource ?? this.sourceFromItems;
    if (!source) {
      this.cancel('superseded');
      this.state(this.hasSnapshot ? 'ready' : 'idle');
      return;
    }
    if (!this.isConnected) return;
    // Streams always have exactly one subscription, even with cancelPolicy=none.
    if (append) {
      // keep loaded items; no cancellation of unrelated runs
    } else if (
      this.cancelPolicy === 'latest' ||
      (this.activeSource &&
        typeof this.activeSource === 'object' &&
        ('subscribe' in this.activeSource ||
          Symbol.asyncIterator in this.activeSource))
    )
      this.cancel('superseded');
    this.activeSource = this.dataSource ?? this.sourceFromItems;
    const run: RequestRun = {
      source,
      provider: !!this.dataProvider,
      append,
      controller: new AbortController(),
      cleanups: new Set(),
    };
    run.request = this.request(run);
    this.latestRun = run;
    this.runs.add(run);
    this.showLoading = false;
    this.state('loading');
    const timer = setTimeout(() => {
      if (this.runs.has(run) && this.dataState === 'loading') {
        this.showLoading = true;
        this.requestUpdate();
      }
    }, this.loadingDelay);
    run.cleanups.add(() => clearTimeout(timer));
    void this.attempt(run, 1);
  }
  private request(run: RequestRun): WarDataListRequest {
    const client =
      run.provider && this.activeMode === 'client' && this.mode !== 'server';
    return {
      start: client ? 0 : run.append ? this.rawItems.length : this.start,
      count: client ? this.clientCount() : this.pageSize || this.count,
      sort: client ? undefined : this.sort,
      filter: client ? undefined : this.filter,
      cursor: run.append ? this.nextCursor : this.cursor,
      signal: run.controller.signal,
    };
  }
  private clientCount(): number {
    return this.mode === 'auto' && this.total !== undefined
      ? this.total
      : Number.MAX_SAFE_INTEGER;
  }
  /** Auto mode decides from the first response total; unknown totals use the server. */
  private decideMode(response: WarDataListResponse, run: RequestRun): boolean {
    if (this.mode !== 'auto' || this.modeSettled) return false;
    this.modeSettled = true;
    const client =
      response.total !== undefined && response.total <= this.autoThreshold;
    this.setMode(client ? 'client' : 'server', 'auto');
    if (client && response.items.length < response.total!) {
      this.total = response.total;
      this.finish(run);
      this.load();
      return true;
    }
    return false;
  }
  private finish(run: RequestRun): void {
    for (const cleanup of run.cleanups) cleanup();
    run.cleanups.clear();
    this.runs.delete(run);
  }
  private accept(value: unknown): void {
    if (!Array.isArray(value))
      throw new TypeError('WarDataList source must return an array.');
    this.setItems(value);
    this.state('ready');
    if (this.pendingPatches.length) {
      const patches = this.pendingPatches.splice(0);
      this.applyPatch(patches);
    }
  }
  private async attempt(run: RequestRun, attempt: number): Promise<void> {
    if (!this.runs.has(run)) return;
    try {
      const source = run.source;
      const request = run.request!;
      if (
        !run.provider &&
        source &&
        typeof source === 'object' &&
        ('subscribe' in source || Symbol.asyncIterator in source)
      ) {
        this.stream(run, source as WarDataListSource, attempt);
        return;
      }
      this.event('dataRequest', { request, attempt });
      let result: unknown;
      if (run.provider) {
        const provider = source as WarDataListProvider;
        result = this.cacheStore
          ? this.cached(run, provider, request)
          : typeof provider === 'function'
            ? provider(request)
            : provider.getData(request);
      } else result = typeof source === 'function' ? source(request) : source;
      if (this.timeout > 0)
        result = Promise.race([
          Promise.resolve(result),
          new Promise((_, reject) => {
            const timer = setTimeout(
              () => reject(new Error('WarDataList request timeout')),
              this.timeout,
            );
            run.cleanups.add(() => clearTimeout(timer));
          }),
        ]);
      result = await result;
      if (!this.runs.has(run)) return;
      if (run.provider) {
        const response = this.validateResponse(result, request.count);
        this.total = response.total;
        if (this.decideMode(response, run)) return;
        this.nextCursor = response.nextCursor;
        this.hasMore = response.hasMore;
        if (run.append) this.acceptMore(response, request);
        else this.accept(response.items);
        this.event('dataLoad', { request, response, attempt });
      } else {
        this.accept(result);
        this.event('dataLoad', {
          request,
          response: { items: result },
          attempt,
        });
      }
      this.finish(run);
    } catch (error) {
      this.failure(run, error, attempt);
    }
  }
  private async cached(
    run: RequestRun,
    provider: WarDataListProvider,
    request: WarDataListRequest,
  ): Promise<WarDataListResponse> {
    const store = this.cacheStore!;
    const result = await store.get(provider, request);
    if (result.status !== 'miss')
      this.event('cacheHit', {
        request,
        stale: result.status === 'stale',
        hits: store.hits,
        misses: store.misses,
      });
    if (result.revalidation) {
      this.revalidating = true;
      void result.revalidation.then((fresh) => {
        this.revalidating = false;
        if (
          fresh &&
          this.latestRun === run &&
          !this.runs.has(run) &&
          !run.append &&
          this.cacheStore === store
        ) {
          this.total = fresh.total;
          this.nextCursor = fresh.nextCursor;
          this.hasMore = fresh.hasMore;
          this.accept(fresh.items);
          this.event('dataLoad', {
            request,
            response: fresh,
            attempt: 1,
            revalidated: true,
          });
        }
        this.requestUpdate();
      });
    }
    return result.response;
  }
  /**
   * Applies a change at once and runs `commit`. If commit rejects, exactly that
   * change is reverted. Mutations on one key run in order; different keys are independent.
   */
  mutate(mutation: WarDataListMutation): Promise<WarDataListMutationResult> {
    const previous = this.mutationQueues.get(mutation.key) ?? Promise.resolve();
    const run = previous.then(() => this.runMutation(mutation));
    this.mutationQueues.set(mutation.key, run);
    void run.finally(() => {
      if (this.mutationQueues.get(mutation.key) === run)
        this.mutationQueues.delete(mutation.key);
    });
    return run;
  }
  private indexOfKey(key: WarDataListKey): number {
    return this.rawItems.findIndex((item, i) => this.getKey(item, i) === key);
  }
  private async runMutation(
    mutation: WarDataListMutation,
  ): Promise<WarDataListMutationResult> {
    const { type, key } = mutation;
    const index = this.indexOfKey(key);
    const before = index >= 0 ? this.rawItems[index] : undefined;
    const wasSelected = this.selectedKeys.includes(key);
    const next = [...this.rawItems];
    if (type === 'add') {
      const at = Math.max(
        0,
        Math.min(next.length, mutation.index ?? next.length),
      );
      next.splice(at, 0, mutation.item);
    } else if (index >= 0) {
      if (type === 'remove') next.splice(index, 1);
      else next[index] = mutation.item;
    }
    this.pendingKeys.add(key);
    this.setItems(next);
    this.selectedKeys =
      type === 'remove'
        ? this.selectedKeys.filter((k) => k !== key)
        : this.selectedKeys;
    try {
      const result = await mutation.commit();
      this.pendingKeys.delete(key);
      if (
        type !== 'remove' &&
        result !== undefined &&
        result !== null &&
        typeof result === 'object'
      ) {
        const at = this.indexOfKey(key);
        const replaced = [...this.rawItems];
        if (at >= 0) replaced[at] = result;
        this.setItems(replaced);
      } else this.requestUpdate();
      return this.settleMutation({ status: 'committed', type, key });
    } catch (error) {
      this.pendingKeys.delete(key);
      const items = [...this.rawItems];
      const at = this.indexOfKey(key);
      if (type === 'add') {
        if (at >= 0) items.splice(at, 1);
      } else if (type === 'update') {
        if (at >= 0) items[at] = before;
      } else {
        items.splice(Math.min(index, items.length), 0, before);
        if (wasSelected) this.selectedKeys = [...this.selectedKeys, key];
      }
      this.setItems(items);
      this.announcement = `Could not save, change reverted`;
      this.announcementAt = Date.now();
      return this.settleMutation({ status: 'rolledBack', type, key, error });
    }
  }
  private settleMutation(
    result: WarDataListMutationResult,
  ): WarDataListMutationResult {
    this.event('mutationSettled', result);
    return result;
  }
  /** Removes cached pages; with a predicate only entries whose params match. */
  invalidateCache(
    predicate?: (params: unknown, key: string) => boolean,
  ): number {
    return this.cacheStore?.invalidate(predicate) ?? 0;
  }
  private acceptMore(
    response: WarDataListResponse,
    request: WarDataListRequest,
  ): void {
    const known = new Set(
      this.rawItems.map((item, index) => this.getKey(item, index)),
    );
    const fresh = response.items.filter((item, index) => {
      const key = this.getKey(item, this.rawItems.length + index);
      if (this.itemKey !== undefined && known.has(key)) {
        console.warn(
          `WarDataList skipped an already loaded key: ${String(key)}`,
        );
        return false;
      }
      return true;
    });
    this.loadingMore = false;
    this.moreFailed = false;
    this.hasMore =
      response.hasMore ??
      (response.total !== undefined
        ? this.rawItems.length + fresh.length < response.total
        : response.items.length >= request.count);
    if (response.items.length === 0) this.hasMore = false;
    this.setItems([...this.rawItems, ...fresh]);
    this.state('ready');
    this.moreAnnouncement = `${fresh.length} more items loaded`;
    this.announcement = this.moreAnnouncement;
  }
  /** Loads the next chunk; concurrent calls and calls after the end are ignored. */
  loadMore(): void {
    if (
      !this.dataProvider ||
      this.loadingMore ||
      this.dataState === 'loading' ||
      this.hasMore === false
    )
      return;
    this.loadingMore = true;
    this.moreFailed = false;
    this.load(true);
  }
  private onListScroll(event: Event): void {
    if (!this.restoring) this.lastUserScroll = Date.now();
    if (this.loadMode !== 'scroll') return;
    const list = event.currentTarget as HTMLElement;
    const row = list.querySelector<HTMLElement>('[role="listitem"]');
    const height = row?.offsetHeight || 32;
    const remaining =
      (list.scrollHeight - list.scrollTop - list.clientHeight) / height;
    if (remaining <= this.loadThreshold) this.loadMore();
  }
  private validateResponse(value: unknown, count: number): WarDataListResponse {
    if (
      !value ||
      typeof value !== 'object' ||
      !('items' in value) ||
      !Array.isArray(value.items)
    )
      throw new TypeError('Provider response.items must be an array.');
    const response = value as WarDataListResponse;
    if (
      response.total !== undefined &&
      (!Number.isFinite(response.total) ||
        !Number.isInteger(response.total) ||
        response.total < response.items.length)
    )
      throw new TypeError(
        'Provider total must be a non-negative integer at least as large as items.length.',
      );
    if (response.hasMore !== undefined && typeof response.hasMore !== 'boolean')
      throw new TypeError('Provider hasMore must be boolean.');
    if (response.items.length > count) {
      console.warn(
        'WarDataList provider returned more items than requested; truncating.',
      );
      return {
        ...response,
        items: response.items.slice(0, Math.max(0, count)),
      };
    }
    return response;
  }
  private failure(run: RequestRun, error: unknown, attempt: number): void {
    if (!this.runs.has(run)) return;
    const policy = this.retryPolicy;
    const status =
      error && typeof error === 'object' && 'status' in error
        ? error.status
        : undefined;
    let allowed = status !== 404;
    try {
      allowed = policy?.retryOn?.(error) ?? allowed;
    } catch {
      allowed = false;
    }
    const willRetry = !!policy && attempt < policy.maxAttempts && allowed;
    if (run.append) {
      this.loadingMore = false;
      this.moreFailed = true;
      this.loadError = error;
      this.runs.delete(run);
      for (const cleanup of run.cleanups) cleanup();
      run.cleanups.clear();
      this.state('ready');
      this.event('dataError', { error, attempt, willRetry: false });
      return;
    }
    this.loadError = error;
    const hadFocus = !!this.shadowRoot?.activeElement;
    this.state('error');
    this.event('dataError', { error, attempt, willRetry });
    if (hadFocus)
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLButtonElement>('[role="alert"] button')
          ?.focus(),
      );
    for (const cleanup of run.cleanups) cleanup();
    run.cleanups.clear();
    if (!willRetry) {
      this.runs.delete(run);
      return;
    }
    const jitter = Math.max(0, Math.min(1, policy.jitter ?? 0));
    const delay =
      Math.min(
        policy.maxDelay ?? 30000,
        (policy.baseDelay ?? 500) * 2 ** (attempt - 1),
      ) *
      (1 + jitter * (Math.random() * 2 - 1));
    const schedule = () => {
      const timer = setTimeout(() => {
        if (!this.runs.has(run)) return;
        this.state('loading');
        void this.attempt(run, attempt + 1);
      }, delay);
      run.cleanups.add(() => clearTimeout(timer));
    };
    if (policy.waitForOnline && !navigator.onLine) {
      window.addEventListener('online', schedule, { once: true });
      run.cleanups.add(() => window.removeEventListener('online', schedule));
    } else schedule();
  }
  private stream(
    run: RequestRun,
    source: WarDataListSource,
    attempt: number,
  ): void {
    let completed = false;
    let frame: number | undefined;
    let snapshot: unknown;
    let patches: WarDataListPatch[] = [];
    const flush = () => {
      frame = undefined;
      if (!this.runs.has(run)) return;
      try {
        if (this.patchMode) {
          this.applyPatch(patches);
          patches = [];
        } else this.accept(snapshot);
      } catch (error) {
        fail(error);
        return;
      }
      if (completed) {
        this.state('complete');
        this.finish(run);
      }
    };
    const next = (value: unknown) => {
      if (completed || !this.runs.has(run)) return;
      if (this.patchMode) {
        if (!Array.isArray(value)) {
          fail(new TypeError('Patch stream must emit arrays.'));
          return;
        }
        patches.push(...(value as WarDataListPatch[]));
      } else snapshot = value;
      frame ??= requestAnimationFrame(flush);
    };
    const fail = (error: unknown) => {
      if (completed || !this.runs.has(run)) return;
      completed = true;
      this.failure(run, error, attempt);
    };
    const complete = () => {
      if (completed || !this.runs.has(run)) return;
      completed = true;
      if (frame === undefined) {
        this.state('complete');
        this.finish(run);
      }
    };
    run.cleanups.add(() => {
      if (frame !== undefined) cancelAnimationFrame(frame);
    });
    if (typeof source === 'object' && 'subscribe' in source) {
      const subscription = source.subscribe({ next, error: fail, complete });
      const cleanup = () => {
        if (typeof subscription === 'function') subscription();
        else subscription?.unsubscribe();
      };
      if (!this.runs.has(run) || completed) cleanup();
      else run.cleanups.add(cleanup);
    } else if (typeof source === 'object' && Symbol.asyncIterator in source) {
      const iterator = source[Symbol.asyncIterator]();
      run.cleanups.add(() => {
        void iterator.return?.().catch(() => undefined);
      });
      void (async () => {
        try {
          while (this.runs.has(run) && !completed) {
            const result = await iterator.next();
            if (result.done) {
              complete();
              break;
            }
            next(result.value);
          }
        } catch (error) {
          fail(error);
        }
      })();
    }
  }

  applyPatch(ops: WarDataListPatch[]): void {
    if (!Array.isArray(ops)) {
      this.event('patchError', {
        error: new TypeError('Patches must be an array'),
        ops,
      });
      return;
    }
    if (!this.hasSnapshot && this.dataState === 'loading') {
      this.pendingPatches.push(...ops);
      return;
    }
    const next = [...this.rawItems];
    for (const op of ops) {
      try {
        if (!op || !['add', 'update', 'remove', 'move'].includes(op.type))
          throw new Error('Invalid patch type');
        const index = next.findIndex(
          (item, i) => this.getKey(item, i) === op.key,
        );
        const destination = Math.max(
          0,
          Math.min(
            next.length,
            Number.isFinite(op.index) ? Math.trunc(op.index!) : next.length,
          ),
        );
        if (op.type === 'add') {
          if (op.item === undefined) throw new Error('Add requires an item');
          if (this.getKey(op.item, destination) !== op.key)
            throw new Error('Patch key must match item key');
          if (index >= 0 && !this.patchUpsert)
            throw new Error('Duplicate patch key');
          if (index >= 0) next[index] = op.item;
          else next.splice(destination, 0, op.item);
        } else {
          if (index < 0) throw new Error('Unknown patch key');
          if (op.type === 'remove') next.splice(index, 1);
          if (op.type === 'move') {
            const [item] = next.splice(index, 1);
            next.splice(Math.min(destination, next.length), 0, item);
          }
          if (op.type === 'update') {
            const item =
              op.item ??
              (op.changes &&
              typeof next[index] === 'object' &&
              next[index] !== null
                ? { ...next[index], ...op.changes }
                : undefined);
            if (item === undefined || this.getKey(item, index) !== op.key)
              throw new Error(
                'Update requires an item with the same key or object changes',
              );
            next[index] = item;
          }
        }
      } catch (error) {
        this.event('patchError', { op, error });
      }
    }
    this.setItems(next);
  }
}

defineWarElement('data-list', WarDataList);
