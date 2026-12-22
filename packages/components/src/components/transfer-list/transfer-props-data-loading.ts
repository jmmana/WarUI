import { type PropertyDeclarations } from 'lit';

import {
  type TransferFieldNames,
  type TransferKey,
  type TransferKeyEquality,
} from './transfer-model.js';

import {
  type WarTransferListTemplateResult,
  type TransferBucket,
  type TransferSelection,
} from './transfer-types.js';

import {
  type TransferWorkerLike,
  type TransferDataSource,
} from './transfer-data-types.js';

import { TransferItemDisplayProps } from './transfer-props-item-display.js';

/** Data, selection, virtualization and loading properties of the transfer list. */
export abstract class TransferDataLoadingProps extends TransferItemDisplayProps {
  static override properties: PropertyDeclarations = {
    items: { attribute: false },
    fieldNames: { attribute: false },
    getItemKey: { attribute: false },
    getItemLabel: { attribute: false },
    keyEquality: { attribute: 'key-equality' },
    sourceTitle: { attribute: 'source-title' },
    targetTitle: { attribute: 'target-title' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    selectedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    valueFormat: { attribute: 'value-format' },
    targetOrder: { attribute: 'target-order' },
    insertPosition: { attribute: 'insert-position' },
    missingKeyPolicy: { attribute: 'missing-key-policy' },
    renderMissingItem: { attribute: false },
    loading: { type: Boolean, reflect: true },
    targets: { attribute: false },
    membership: { attribute: false },
    sourceRetainsItems: { type: Boolean, attribute: 'source-retains-items' },
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selectionMode: { attribute: 'selection-mode' },
    selectOnRowClick: { type: Boolean, attribute: 'select-on-row-click' },
    rowClickBehavior: { attribute: 'row-click-behavior' },
    rangeSelection: { type: Boolean, attribute: 'range-selection' },
    showCheckboxes: { type: Boolean, attribute: 'show-checkboxes' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    showSelectionCount: { type: Boolean, attribute: 'show-selection-count' },
    selectAllScope: { attribute: 'select-all-scope' },
    clearSelectionAfterMove: {
      type: Boolean,
      attribute: 'clear-selection-after-move',
    },
    showMoveAll: { type: Boolean, attribute: 'show-move-all' },
    showMoveFiltered: { type: Boolean, attribute: 'show-move-filtered' },
    filterText: { attribute: false },
    virtualization: { type: Boolean },
    itemHeight: { attribute: 'item-height' },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    getItemHeight: { attribute: false },
    scrollingPlaceholder: { type: Boolean, attribute: 'scrolling-placeholder' },
    scrollDebounceMs: { type: Number, attribute: 'scroll-debounce-ms' },
    onScrollStateChange: { attribute: false },
    onFocusChange: { attribute: false },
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
  };

  declare items: readonly unknown[];
  declare fieldNames: TransferFieldNames | undefined;
  declare getItemKey: ((item: unknown) => TransferKey) | undefined;
  declare getItemLabel: ((item: unknown) => string) | undefined;
  declare keyEquality: TransferKeyEquality;
  declare sourceTitle: string | undefined;
  declare targetTitle: string | undefined;
  declare value: unknown;
  declare defaultValue: unknown;
  declare selectedKeys: TransferSelection | undefined;
  declare defaultSelectedKeys: TransferSelection | undefined;
  declare valueFormat: 'keys' | 'items';
  declare targetOrder: 'append' | 'prepend' | 'source';
  declare insertPosition: 'start' | 'end' | undefined;
  declare missingKeyPolicy: 'retain' | 'prune';
  declare renderMissingItem: ((key: TransferKey) => string) | undefined;
  declare loading: boolean;
  declare targets: readonly TransferBucket[] | undefined;
  declare membership: 'exclusive' | 'shared';
  declare sourceRetainsItems: boolean | undefined;
  declare name: string;
  declare required: boolean;
  declare disabled: boolean;
  declare selectionMode: 'multiple' | 'single';
  declare selectOnRowClick: boolean;
  declare rowClickBehavior: 'toggle' | 'replace';
  declare rangeSelection: boolean;
  declare showCheckboxes: boolean;
  declare showSelectAll: boolean;
  declare showSelectionCount: boolean;
  declare selectAllScope: 'all' | 'filtered';
  declare clearSelectionAfterMove: boolean;
  declare showMoveAll: boolean;
  declare showMoveFiltered: boolean;
  declare filterText: string | Record<string, string> | undefined;
  declare onFocusChange: ((key: TransferKey) => void) | undefined;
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
  declare loadingContent:
    (() => WarTransferListTemplateResult | string) | undefined;
  declare emptyContent:
    (() => WarTransferListTemplateResult | string) | undefined;
  declare errorContent:
    ((error: unknown) => WarTransferListTemplateResult | string) | undefined;
  declare onLoadStart: ((detail: Record<string, unknown>) => void) | undefined;
  declare onLoadEnd: ((detail: Record<string, unknown>) => void) | undefined;
  declare onLoadError: ((detail: Record<string, unknown>) => void) | undefined;
  declare onLoadAbort: ((detail: Record<string, unknown>) => void) | undefined;

  constructor() {
    super();
    this.items = [];
    this.keyEquality = 'strict';
    this.valueFormat = 'keys';
    this.targetOrder = 'append';
    this.missingKeyPolicy = 'retain';
    this.membership = 'exclusive';
    this.name = '';
    this.selectionMode = 'multiple';
    this.selectOnRowClick = true;
    this.rowClickBehavior = 'toggle';
    this.rangeSelection = true;
    this.showCheckboxes = true;
    this.showSelectAll = true;
    this.showSelectionCount = true;
    this.selectAllScope = 'filtered';
    this.clearSelectionAfterMove = true;
    this.disabled = false;
    this.required = false;
    this.loading = false;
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
  }
}
