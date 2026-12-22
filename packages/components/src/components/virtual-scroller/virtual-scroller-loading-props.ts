import { VirtualScrollerStructureProps } from './virtual-scroller-structure-props.js';
import type { WarVirtualScrollerGroupBy } from './virtual-scroller-groups.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** Data loading and grouping properties. */
export abstract class VirtualScrollerLoadingProps extends VirtualScrollerStructureProps {
  static override properties = {
    ...VirtualScrollerStructureProps.properties,
    maxCachedBlocks: { type: Number, attribute: 'max-cached-blocks' },
    evictionPolicy: { attribute: 'eviction-policy' },
    maxConcurrentRequests: {
      type: Number,
      attribute: 'max-concurrent-requests',
    },
    prefetchBlocks: { type: Number, attribute: 'prefetch-blocks' },
    fetchDebounce: { type: Number, attribute: 'fetch-debounce' },
    fetchDebounceMode: { attribute: 'fetch-debounce-mode' },
    scrollVelocityThreshold: {
      type: Number,
      attribute: 'scroll-velocity-threshold',
    },
    retryAttempts: { type: Number, attribute: 'retry-attempts' },
    retryBase: { type: Number, attribute: 'retry-base' },
    retryMax: { type: Number, attribute: 'retry-max' },
    paused: { type: Boolean },
    pauseWhenOffline: { type: Boolean, attribute: 'pause-when-offline' },
    cursorMode: { type: Boolean, attribute: 'cursor-mode' },
    itemIterator: { attribute: false },
    iteratorPullSize: { type: Number, attribute: 'iterator-pull-size' },
    infinite: { type: Boolean },
    hasMore: { type: Boolean, attribute: 'has-more' },
    hasMoreBefore: { type: Boolean, attribute: 'has-more-before' },
    loading: { type: Boolean },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    loadThresholdUnit: { attribute: 'load-threshold-unit' },
    initialScrollPosition: { attribute: 'initial-scroll-position' },
    renderEnd: { attribute: false },
    renderLoading: { attribute: false },
    renderEmpty: { attribute: false },
    renderError: { attribute: false },
    filtered: { type: Boolean },
    skeleton: { type: Boolean },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    paginationMode: { attribute: 'pagination-mode' },
    pageSize: { type: Number, attribute: 'page-size' },
    currentPage: { type: Number, attribute: 'current-page' },
    groupBy: { attribute: false },
    groupSort: { attribute: 'group-sort' },
    itemSort: { attribute: false },
    groupHeaderSize: { type: Number, attribute: 'group-header-size' },
    groupFooterSize: { type: Number, attribute: 'group-footer-size' },
    showGroupFooters: { type: Boolean, attribute: 'show-group-footers' },
    groupAggregate: { attribute: false },
    renderGroupHeader: { attribute: false },
    renderGroupFooter: { attribute: false },
    collapsible: { type: Boolean },
    collapsedGroups: { attribute: false },
    controlledGroups: { type: Boolean, attribute: 'controlled-groups' },
  };

  declare maxCachedBlocks: number;
  declare evictionPolicy: 'lru' | 'distance';
  declare maxConcurrentRequests: number;
  declare prefetchBlocks: number;
  declare fetchDebounce: number;
  declare fetchDebounceMode: 'time' | 'velocity';
  declare scrollVelocityThreshold: number;
  declare retryAttempts: number;
  declare retryBase: number;
  declare retryMax: number;
  declare paused: boolean;
  declare pauseWhenOffline: boolean;
  declare cursorMode: boolean;
  declare itemIterator:
    | Iterator<unknown>
    | AsyncIterator<unknown>
    | Iterable<unknown>
    | AsyncIterable<unknown>
    | null;
  declare iteratorPullSize: number;
  declare infinite: boolean;
  declare hasMore: boolean;
  declare hasMoreBefore: boolean;
  declare loading: boolean;
  declare loadThreshold: number;
  declare loadThresholdUnit: 'items' | 'px' | 'viewports';
  declare initialScrollPosition: 'start' | 'end';
  declare renderEnd: (() => WarVirtualScrollerTemplateResult | string) | null;
  declare renderLoading:
    (() => WarVirtualScrollerTemplateResult | string) | null;
  declare renderEmpty:
    | ((context: {
        reason: 'no-data' | 'filtered';
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare renderError:
    | ((context: {
        index: number;
        retry: () => void;
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare filtered: boolean;
  declare skeleton: boolean;
  declare skeletonCount: number;
  declare paginationMode: 'infinite' | 'paged';
  declare pageSize: number;
  declare currentPage: number;
  declare groupBy:
    WarVirtualScrollerGroupBy | WarVirtualScrollerGroupBy[] | null;
  declare groupSort: 'asc' | 'desc' | 'none';
  declare itemSort: ((a: unknown, b: unknown) => number) | null;
  declare groupHeaderSize: number;
  declare groupFooterSize: number;
  declare showGroupFooters: boolean;
  declare groupAggregate: ((items: unknown[]) => unknown) | null;
  declare renderGroupHeader:
    | ((group: {
        key: unknown;
        path: unknown[];
        level: number;
        count: number;
        expanded: boolean;
        sticky: boolean;
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare renderGroupFooter:
    | ((group: {
        key: unknown;
        count: number;
        items: unknown[];
        aggregate: unknown;
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare collapsible: boolean;
  declare collapsedGroups: unknown[];
  declare controlledGroups: boolean;

  constructor() {
    super();
    this.maxCachedBlocks = 0;
    this.evictionPolicy = 'lru';
    this.maxConcurrentRequests = 4;
    this.prefetchBlocks = 0;
    this.fetchDebounce = 0;
    this.fetchDebounceMode = 'time';
    this.scrollVelocityThreshold = 2;
    this.retryAttempts = 0;
    this.retryBase = 500;
    this.retryMax = 8000;
    this.paused = false;
    this.pauseWhenOffline = false;
    this.cursorMode = false;
    this.itemIterator = null;
    this.iteratorPullSize = 50;
    this.infinite = false;
    this.hasMore = true;
    this.hasMoreBefore = false;
    this.loading = false;
    this.loadThreshold = 5;
    this.loadThresholdUnit = 'items';
    this.initialScrollPosition = 'start';
    this.renderEnd = null;
    this.renderLoading = null;
    this.renderEmpty = null;
    this.renderError = null;
    this.filtered = false;
    this.skeleton = false;
    this.skeletonCount = 8;
    this.paginationMode = 'infinite';
    this.pageSize = 100;
    this.currentPage = 0;
    this.groupBy = null;
    this.groupSort = 'asc';
    this.itemSort = null;
    this.groupHeaderSize = 0;
    this.groupFooterSize = 0;
    this.showGroupFooters = false;
    this.groupAggregate = null;
    this.renderGroupHeader = null;
    this.renderGroupFooter = null;
    this.collapsible = false;
    this.collapsedGroups = [];
    this.controlledGroups = false;
  }
}
