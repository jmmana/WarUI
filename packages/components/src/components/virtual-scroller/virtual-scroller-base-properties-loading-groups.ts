import { type WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { type WarVirtualScrollerStore } from './virtual-scroller-scroll.js';
import { type WarVirtualScrollerFetchRange } from './virtual-scroller-source.js';
import { VirtualScrollerPropertiesStickyIndexBase } from './virtual-scroller-base-properties-sticky-index.js';

/** Declares the 35 properties from jumpBottom to loading. */
export abstract class VirtualScrollerPropertiesLoadingGroupsBase extends VirtualScrollerPropertiesStickyIndexBase {


  declare jumpBottom: boolean;

  declare jumpThreshold: number;

  declare jumpBehavior: 'instant' | 'smooth';

  declare renderJumpControl:
    | ((control: {
        direction: 'top' | 'bottom';
        visible: boolean;
        activate: () => void;
      }) => WarVirtualScrollerTemplateResult | string)
    | null;

  declare keyboardNavigation: boolean;

  declare pageStep: 'viewport' | number;

  declare focusOnArrive: boolean;

  declare followOutput: 'off' | 'instant' | 'smooth';

  declare unreadFilter: ((item: unknown) => boolean) | null;

  declare restoreKey: string;

  declare scrollStore: WarVirtualScrollerStore | null;

  declare fetchRange: WarVirtualScrollerFetchRange | null;

  declare blockSize: number;

  declare totalCount: number | null;

  declare estimatedTotal: number | null;

  declare overshootBlocks: number;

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

  static override properties = {
    ...VirtualScrollerPropertiesStickyIndexBase.properties,
    jumpBottom: { type: Boolean, attribute: 'jump-bottom' },
    jumpThreshold: { type: Number, attribute: 'jump-threshold' },
    jumpBehavior: { attribute: 'jump-behavior' },
    renderJumpControl: { attribute: false },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    pageStep: { attribute: false },
    focusOnArrive: { type: Boolean, attribute: 'focus-on-arrive' },
    followOutput: { attribute: 'follow-output' },
    unreadFilter: { attribute: false },
    restoreKey: { attribute: 'restore-key' },
    scrollStore: { attribute: false },
    fetchRange: { attribute: false },
    blockSize: { type: Number, attribute: 'block-size' },
    totalCount: { type: Number, attribute: 'total-count' },
    estimatedTotal: { type: Number, attribute: 'estimated-total' },
    overshootBlocks: { type: Number, attribute: 'overshoot-blocks' },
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
  };

  constructor() {
    super();
    this.jumpBottom = false;
    this.jumpThreshold = 2;
    this.jumpBehavior = 'instant';
    this.renderJumpControl = null;
    this.keyboardNavigation = true;
    this.pageStep = 'viewport';
    this.focusOnArrive = false;
    this.followOutput = 'off';
    this.unreadFilter = null;
    this.restoreKey = '';
    this.scrollStore = null;
    this.fetchRange = null;
    this.blockSize = 100;
    this.totalCount = null;
    this.estimatedTotal = null;
    this.overshootBlocks = 1;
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
  }
}
