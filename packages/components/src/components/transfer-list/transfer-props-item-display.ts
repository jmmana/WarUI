import { type PropertyDeclarations } from 'lit';

import { type WarTransferListTemplateResult } from './transfer-types.js';

import { type TransferColumn } from './transfer-data-types.js';

import { TransferDragSearchProps } from './transfer-props-drag-search.js';

/** Item display, grouping and tree properties of the transfer list. */
export abstract class TransferItemDisplayProps extends TransferDragSearchProps {
  static override properties: PropertyDeclarations = {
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
    pageSize: { type: Number, attribute: 'page-size' },
    pageSizeOptions: { attribute: false },
    prefetchAdjacentPages: {
      type: Boolean,
      attribute: 'prefetch-adjacent-pages',
    },
    maxCachedPages: { type: Number, attribute: 'max-cached-pages' },
    measurementCacheLimit: {
      type: Number,
      attribute: 'measurement-cache-limit',
    },
    evictionPolicy: { attribute: 'eviction-policy' },
    onEvict: { attribute: false },
    cancelOnFilterChange: {
      type: Boolean,
      attribute: 'cancel-on-filter-change',
    },
    retryPolicy: { attribute: 'retry-policy' },
    maxRetries: { type: Number, attribute: 'max-retries' },
    minFilterLength: { type: Number, attribute: 'min-filter-length' },
    filterDebounceMs: { type: Number, attribute: 'filter-debounce-ms' },
    selectAllMode: { attribute: 'select-all-mode' },
    scrollAlign: { attribute: 'scroll-align' },
    preserveScrollOnPrepend: {
      type: Boolean,
      attribute: 'preserve-scroll-on-prepend',
    },
    onItemsChange: { attribute: false },
    perfOverlay: { type: Boolean, attribute: 'perf-overlay' },
    perfSampleRate: { type: Number, attribute: 'perf-sample-rate' },
    onPerfSample: { attribute: false },
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    itemDisabledField: { attribute: 'item-disabled-field' },
    itemTemplate: { attribute: false },
    iconField: { attribute: 'icon-field' },
    avatarField: { attribute: 'avatar-field' },
    avatarFallback: { attribute: 'avatar-fallback' },
    avatarShape: { attribute: 'avatar-shape' },
    leadingVisualSize: { attribute: 'leading-visual-size' },
    secondaryTextField: { attribute: 'secondary-text-field' },
    secondaryTextLines: { type: Number, attribute: 'secondary-text-lines' },
    badgeField: { attribute: 'badge-field' },
    badgeVariantField: { attribute: 'badge-variant-field' },
    badgeTemplate: { attribute: false },
    badgeStyle: { attribute: 'badge-style' },
    titles: { attribute: false },
    showCounter: { type: Boolean, attribute: 'show-counter' },
    counterFormat: { attribute: false },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    showFooter: { type: Boolean, attribute: 'show-footer' },
    emptyText: { attribute: false },
    buttonTemplate: { attribute: false },
    buttonLayout: { attribute: 'button-layout' },
    density: { reflect: true },
    viewMode: { attribute: 'view-mode' },
    columns: { attribute: false },
    showColumnHeaders: { type: Boolean, attribute: 'show-column-headers' },
    groupBy: { attribute: 'group-by' },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    groupsCollapsed: { attribute: false },
    groupSort: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    groupSelectable: { type: Boolean, attribute: 'group-selectable' },
    treeMode: { type: Boolean, attribute: 'tree-mode' },
    childrenField: { attribute: 'children-field' },
    parentField: { attribute: 'parent-field' },
  };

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
  declare endContent:
    (() => WarTransferListTemplateResult | string) | undefined;
  declare page: number;
  declare pageSizeOptions: readonly number[] | undefined;
  declare prefetchAdjacentPages: boolean;
  declare maxCachedPages: number;
  declare measurementCacheLimit: number;
  declare evictionPolicy: 'lru' | 'fifo';
  declare onEvict: ((detail: Record<string, unknown>) => void) | undefined;
  declare cancelOnFilterChange: boolean;
  declare retryPolicy: 'none' | 'auto';
  declare maxRetries: number;
  declare minFilterLength: number;
  declare filterDebounceMs: number | undefined;
  declare selectAllMode: 'loaded' | 'all-matching';
  declare scrollAlign: 'start' | 'center' | 'end';
  declare preserveScrollOnPrepend: boolean;
  declare onItemsChange: ((items: readonly unknown[]) => void) | undefined;
  declare perfOverlay: boolean;
  declare perfSampleRate: number;
  declare onPerfSample: ((sample: Record<string, unknown>) => void) | undefined;
  declare textField: string | undefined;
  declare valueField: string | undefined;
  declare itemDisabledField: string | undefined;
  declare itemTemplate:
    | ((ctx: {
        item: unknown;
        checked: boolean;
        disabled: boolean;
        panel: string;
        index: number;
        highlightText: string;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare iconField: string | undefined;
  declare avatarField: string | undefined;
  declare avatarFallback: 'initials' | 'none';
  declare avatarShape: 'circle' | 'square';
  declare leadingVisualSize: string | undefined;
  declare secondaryTextField: string | undefined;
  declare secondaryTextLines: number;
  declare badgeField: string | undefined;
  declare badgeVariantField: string | undefined;
  declare badgeTemplate:
    | ((ctx: {
        value: unknown;
        variant: string;
        item: unknown;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare badgeStyle: 'pill' | 'dot';
  declare titles: readonly string[] | undefined;
  declare showCounter: boolean;
  declare counterFormat:
    | string
    | ((c: { checked: number; total: number; visible: number }) => string)
    | undefined;
  declare headerTemplate:
    | ((ctx: {
        panel: string;
        checkedCount: number;
        totalCount: number;
        filteredCount: number;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare footerTemplate:
    | ((ctx: {
        panel: string;
        checkedCount: number;
        totalCount: number;
      }) => WarTransferListTemplateResult | string)
    | Record<
        string,
        (ctx: {
          panel: string;
          checkedCount: number;
          totalCount: number;
        }) => WarTransferListTemplateResult | string
      >
    | undefined;
  declare showFooter: boolean;
  declare emptyText:
    string | Record<string, string | Record<string, string>> | undefined;
  declare buttonTemplate:
    | ((ctx: {
        direction: string;
        disabled: boolean;
        count: number;
        execute: () => void;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare buttonLayout: 'stacked' | 'inline';
  declare density: 'compact' | 'standard' | 'comfortable' | 'spacious';
  declare viewMode: 'list' | 'table';
  declare columns: readonly TransferColumn[] | undefined;
  declare showColumnHeaders: boolean;
  declare groupBy: string | ((item: unknown) => string) | undefined;
  declare collapsibleGroups: boolean;
  declare groupsCollapsed: string[] | Record<string, string[]> | undefined;
  declare groupSort: ((a: string, b: string) => number) | undefined;
  declare groupHeaderTemplate:
    | ((ctx: {
        key: string;
        items: unknown[];
        checkedCount: number;
        collapsed: boolean;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare groupSelectable: boolean;
  declare treeMode: boolean;
  declare childrenField: string;
  declare parentField: string | undefined;
  declare pageSize: number;

  constructor() {
    super();
    this.skeleton = false;
    this.skeletonCount = 5;
    this.loadMode = 'all';
    this.hasMore = false;
    this.loadThreshold = 5;
    this.batchSize = 50;
    this.page = 1;
    this.prefetchAdjacentPages = false;
    this.maxCachedPages = 10;
    this.measurementCacheLimit = 5000;
    this.evictionPolicy = 'lru';
    this.cancelOnFilterChange = true;
    this.retryPolicy = 'none';
    this.maxRetries = 2;
    this.minFilterLength = 0;
    this.selectAllMode = 'loaded';
    this.scrollAlign = 'start';
    this.preserveScrollOnPrepend = false;
    this.perfOverlay = false;
    this.perfSampleRate = 1;
    this.avatarFallback = 'initials';
    this.avatarShape = 'circle';
    this.secondaryTextLines = 1;
    this.badgeStyle = 'pill';
    this.showCounter = false;
    this.buttonLayout = 'stacked';
    this.density = 'standard';
    this.viewMode = 'list';
    this.showColumnHeaders = true;
    this.childrenField = 'children';
    this.pageSize = 50;
  }
}
