import { type TransferWorkerLike, type TransferDataSource } from './transfer-list-data-types.js';
import { type WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListItemProperties } from './transfer-list-props-items.js';

/** Declares the virtualization, scrolling, filtering strategy, loading and paging properties of the transfer list. */
export class TransferListLoadingProperties extends TransferListItemProperties {
  static override properties: PropertyDeclarations = {
    virtualization: { type: Boolean },
    itemHeight: { attribute: 'item-height' },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    getItemHeight: { attribute: false },
    scrollingPlaceholder: { type: Boolean, attribute: 'scrolling-placeholder' },
    scrollDebounceMs: { type: Number, attribute: 'scroll-debounce-ms' },
    onScrollStateChange: { attribute: false },
    onItemMeasured: { attribute: false },
    focusedKey: { attribute: false },
    transferChunkSize: { type: Number, attribute: 'transfer-chunk-size' },
    transferCommitMode: { attribute: 'transfer-commit-mode' },
    onTransferProgress: { attribute: false },
    onTransferCancel: { attribute: false },
    filterFn: { attribute: false },
    filterStrategy: { attribute: 'filter-strategy' },
    workerFilterFactory: { attribute: false },
    workerFallback: { type: Boolean, attribute: 'worker-fallback' },
    onWorkerError: { attribute: false },
    incrementalFilter: { type: Boolean, attribute: 'incremental-filter' },
    dataSource: { attribute: false },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    loadingContent: { attribute: false },
    emptyContent: { attribute: false },
    errorContent: { attribute: false },
    onLoadStart: { attribute: false },
    onLoadEnd: { attribute: false },
    onLoadError: { attribute: false },
    onLoadAbort: { attribute: false },
    onLoadMore: { attribute: false },
    onPageChange: { attribute: false },
    skeleton: { type: Boolean },
    renderSkeleton: { attribute: false },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    loadMode: { attribute: 'load-mode' },
    hasMore: { type: Boolean, attribute: 'has-more' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    batchSize: { type: Number, attribute: 'batch-size' },
    endContent: { attribute: false },
    page: { type: Number },
    pageSizeOptions: { attribute: false },
    prefetchAdjacentPages: {
      type: Boolean,
      attribute: 'prefetch-adjacent-pages',
    },
    maxCachedPages: { type: Number, attribute: 'max-cached-pages' },
  };

  declare virtualization: boolean;

  declare itemHeight: number | 'dynamic';

  declare listHeight: number;

  declare overscan: number;

  declare estimatedItemHeight: number;

  declare getItemHeight: ((item: unknown) => number) | undefined;

  declare scrollingPlaceholder: boolean;

  declare scrollDebounceMs: number;

  declare onScrollStateChange: ((scrolling: boolean) => void) | undefined;

  declare onItemMeasured:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare focusedKey: unknown;

  declare transferChunkSize: number;

  declare transferCommitMode: 'perChunk' | 'atEnd';

  declare onTransferProgress:
    ((p: { processed: number; total: number }) => void) | undefined;

  declare onTransferCancel:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare filterFn: ((item: unknown, query: string) => boolean) | undefined;

  declare filterStrategy: 'main' | 'worker';

  declare workerFilterFactory: (() => TransferWorkerLike) | undefined;

  declare workerFallback: boolean;

  declare onWorkerError: ((error: unknown) => void) | undefined;

  declare incrementalFilter: boolean;

  declare dataSource: TransferDataSource | undefined;

  declare loadingDelay: number;

  declare loadingContent: (() => WarTransferListTemplateResult | string) | undefined;

  declare emptyContent: (() => WarTransferListTemplateResult | string) | undefined;

  declare errorContent:
    ((error: unknown) => WarTransferListTemplateResult | string) | undefined;

  declare onLoadStart: ((detail: Record<string, unknown>) => void) | undefined;

  declare onLoadEnd: ((detail: Record<string, unknown>) => void) | undefined;

  declare onLoadError: ((detail: Record<string, unknown>) => void) | undefined;

  declare onLoadAbort: ((detail: Record<string, unknown>) => void) | undefined;

  declare onLoadMore: ((detail: Record<string, unknown>) => void) | undefined;

  declare onPageChange: ((page: number) => void) | undefined;

  declare skeleton: boolean;

  declare renderSkeleton:
    ((index: number) => WarTransferListTemplateResult | string) | undefined;

  declare skeletonCount: number;

  declare loadMode: 'all' | 'infinite' | 'paged';

  declare hasMore: boolean;

  declare loadThreshold: number;

  declare batchSize: number;

  declare endContent: (() => WarTransferListTemplateResult | string) | undefined;

  declare page: number;

  declare pageSizeOptions: readonly number[] | undefined;

  declare prefetchAdjacentPages: boolean;

  declare maxCachedPages: number;

  constructor() {
    super();
    this.virtualization = false;
    this.itemHeight = 36;
    this.listHeight = 256;
    this.overscan = 3;
    this.estimatedItemHeight = 36;
    this.scrollingPlaceholder = false;
    this.scrollDebounceMs = 150;
    this.transferChunkSize = 0;
    this.transferCommitMode = 'perChunk';
    this.filterStrategy = 'main';
    this.workerFallback = true;
    this.incrementalFilter = false;
    this.loadingDelay = 150;
    this.skeleton = false;
    this.skeletonCount = 5;
    this.loadMode = 'all';
    this.hasMore = false;
    this.loadThreshold = 5;
    this.batchSize = 50;
    this.page = 1;
    this.prefetchAdjacentPages = false;
    this.maxCachedPages = 10;
  }
}
