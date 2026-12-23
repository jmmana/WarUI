import type { PropertyDeclarations } from 'lit';
import type { WarDataListCache,WarDataListCacheOptions } from './cache.js';
import { DataListPropsSearchFilterLayout } from './data-list-props-search-filter-layout.js';
import type { RequestRun,ViewSnapshot } from './data-list-types.js';
import { WarDataListFrameMeter,WarDataListScrollVelocity,type WarDataListPerfMode } from './perf.js';
import { WarDataListRangeLoader } from './range.js';
import type { WarDataListAccessor,WarDataListCancelPolicy,WarDataListClientFilter,WarDataListClientSort,WarDataListDensity,WarDataListDiffStrategy,WarDataListEmptyTemplate,WarDataListErrorTemplate,WarDataListKey,WarDataListLayoutReason,WarDataListLoadMode,WarDataListMode,WarDataListPreserveState,WarDataListProvider,WarDataListRetryPolicy,WarDataListScrollAnchor,WarDataListSkeletonTemplate,WarDataListSource,WarDataListState,WarDataListTemplateResult,WarDataListTrackingMode } from './types.js';

export class DataListPropsProviderCacheRange extends DataListPropsSearchFilterLayout {
  static override properties: PropertyDeclarations = {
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
  };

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

  private failedMedia = new Set<WarDataListKey>();

  private userDensity?: WarDataListDensity;

  private appliedDensity?: WarDataListDensity;

  private layoutReason: WarDataListLayoutReason = 'property';

  private transitionTimer?: ReturnType<typeof setTimeout>;

  private transitioning = false;

  private mutationWatch?: MutationObserver;

  private restored = false;

  private frameMeter = new WarDataListFrameMeter();

  private frameHandle = 0;

  private lastReconcileMs = 0;

  private scrollSpeed = new WarDataListScrollVelocity();

  private deferred = false;

  private measuredMode?: WarDataListPerfMode;

  constructor() {
    super();
    this.emptyTemplate = 'No items';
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
}
