import type { PropertyDeclarations } from 'lit';

import type { WarDataViewGroupHeaderTemplate, WarDataViewErrorMode, WarDataViewError, WarDataViewQuery, WarDataViewUpdateMode, WarDataViewStreamMode, WarDataViewConcurrency, WarDataViewInsertPosition, WarDataViewRetryPolicy, WarDataViewCacheOptions, WarDataViewDataProvider, WarDataViewRemoteOperations, WarDataViewSortDescriptor, WarDataViewSortOption, WarDataViewComparator, WarDataViewCollation } from './types.js';

import type { WarDataViewSelectionChange } from './selection.js';

import type { WarDataViewIndexBar } from './i18nindex.js';
import type { WarDataViewReorderOptions } from './reorder.js';
import type { WarDataViewPagingOptions } from './paging.js';
import type { WarDataViewVirtualizeOptions } from './groupvirtual.js';
import type { WarDataViewGroupDataSource, WarDataViewGroupLoadMode } from './grouplazysource.js';
import type { WarDataViewTreeData } from './grouptree.js';
import type { WarDataViewDetailOptions } from './groupdetail.js';
import type { WarDataViewStickyGroupHeadersOption } from './groupsticky.js';
import type { WarDataViewGroupToggleDetail } from './groupexpand.js';
import { error } from './data-view-sort-data-state.js';

import { DataViewDataCorePropertiesBase } from './data-view-base-data-core-properties.js';

/** Declares the key, template, loading, grouping, paging, remote data and sort properties of the data view. */
export class DataViewDataPropertiesBase extends DataViewDataCorePropertiesBase {
  static override properties: PropertyDeclarations = {
    indexBar: { attribute: false },
    itemInteractive: { type: Boolean, attribute: 'item-interactive' },
    reorderOptions: { attribute: false },
    onSelectionChange: { attribute: false },
    lassoSelection: { type: Boolean, attribute: 'lasso-selection' },
    paging: { attribute: false },
    virtualize: { attribute: false },
    groupDataSource: { attribute: false },
    groupPageSize: { type: Number, attribute: false },
    groupLoadMode: { attribute: false },
    treeData: { attribute: false },
    detail: { attribute: false },
    expandedItems: { attribute: false },
    layoutGroupHeaderTemplates: { attribute: false },
    stickyGroupHeaders: { type: Boolean, attribute: 'sticky-group-headers' },
    collapsedGroups: { attribute: false },
    expandedGroups: { attribute: false },
    groupToggle: { attribute: false },
    errorMode: { attribute: 'error-mode' },
    loadError: { attribute: false },
    preserveScroll: { type: Boolean },
    updateMode: { type: String },
    streamMode: { type: String },
    concurrency: { type: String },
    insertPosition: { type: String },
    retryPolicy: { attribute: false },
    query: { attribute: false },
    pollingInterval: { type: Number, attribute: 'polling-interval' },
    pauseWhenHidden: { type: Boolean, attribute: 'pause-when-hidden' },
    cache: { attribute: false },
    dataProvider: { attribute: false },
    remoteOperations: { attribute: false },
    total: { attribute: false },
    pageSize: { type: Number, attribute: 'page-size' },
    pageIndex: { type: Number, attribute: 'page-index' },
    sortDescriptors: { attribute: false },
    sortOptions: { attribute: false },
    defaultSort: { attribute: false },
    sortDropdownLabel: { type: String, attribute: 'sort-dropdown-label' },
    showUnsorted: { type: Boolean, attribute: 'show-unsorted' },
    multiSort: { type: Boolean, attribute: 'multi-sort' },
    comparators: { attribute: false },
    collation: { attribute: false },
  };

  protected loadingShown = false;

  protected loadingTimer?: ReturnType<typeof setTimeout>;

  declare indexBar?: WarDataViewIndexBar;

  declare itemInteractive?: boolean;

  declare reorderOptions?: WarDataViewReorderOptions;

  declare onSelectionChange?: (change: WarDataViewSelectionChange) => void;

  /** A drag on the empty space of the list selects the items its rectangle reaches. */
  declare lassoSelection?: boolean;

  /*
   * The settings below are read during a drag only (lasso-options.ts), so they
   * are not reactive properties.
   */

  /** `touch` (default) selects any overlap; `contain` only fully covered items. */
  declare lassoIntersectMode?: 'touch' | 'contain';

  /** Pixels the pointer travels before a press becomes a drag (default 4). */
  declare lassoThreshold?: number;

  /** What Ctrl or Cmd does during a drag (default `add`); Ctrl+Shift always toggles. */
  declare lassoModifierBehavior?: 'add' | 'toggle';

  /** Height of the zones that autoscroll during a drag, in pixels (default 40). */
  declare autoScrollEdge?: number;

  declare autoScrollSpeed?: 'slow' | 'normal' | 'fast';

  declare onLassoStart?: (detail: { keys: (string | number)[] }) => void;

  declare onLassoEnd?: (detail: {
    keys: (string | number)[];
    cancelled: boolean;
  }) => void;

  declare paging?: WarDataViewPagingOptions;

  declare virtualize?: boolean | WarDataViewVirtualizeOptions;

  declare groupDataSource?: WarDataViewGroupDataSource;

  declare groupPageSize?: number;

  declare groupLoadMode?: WarDataViewGroupLoadMode;

  declare treeData?: WarDataViewTreeData;

  declare detail?: WarDataViewDetailOptions;

  declare expandedItems?: (string | number)[];

  protected groupsSeen = '';

  declare layoutGroupHeaderTemplates?: Record<
    string,
    WarDataViewGroupHeaderTemplate
  >;

  declare stickyGroupHeaders: WarDataViewStickyGroupHeadersOption;

  declare collapsedGroups: string[];

  /** Controlled expansion: the keys of expanded groups. */
  declare expandedGroups?: string[];

  declare groupToggle?: (detail: WarDataViewGroupToggleDetail) => void;

  declare errorMode: WarDataViewErrorMode;

  declare loadError?: (detail: {
    error: WarDataViewError;
    request: WarDataViewQuery;
  }) => void;

  declare preserveScroll: boolean;

  declare updateMode: WarDataViewUpdateMode;

  declare streamMode: WarDataViewStreamMode;

  declare concurrency: WarDataViewConcurrency;

  declare insertPosition: WarDataViewInsertPosition;

  declare retryPolicy: WarDataViewRetryPolicy;

  declare query: WarDataViewQuery;

  declare pollingInterval: number;

  declare pauseWhenHidden: boolean;

  declare cache?: WarDataViewCacheOptions;

  declare dataProvider?: WarDataViewDataProvider;

  declare remoteOperations: WarDataViewRemoteOperations;

  declare total: number | null;

  declare pageSize: number;

  declare pageIndex: number;

  declare sortDescriptors: WarDataViewSortDescriptor[];

  declare sortOptions: WarDataViewSortOption[];

  declare defaultSort?: WarDataViewSortDescriptor;

  declare sortDropdownLabel: string;

  declare showUnsorted: boolean;

  /** Lets the sort panel stack several levels. */
  declare multiSort: boolean;

  /** Named comparators that sortOptions[].comparator can reference. */
  declare comparators: Record<string, WarDataViewComparator>;

  /** Collation for string sorting (Intl.Collator options). */
  declare collation: WarDataViewCollation | undefined;

  constructor() {
    super();
    this.stickyGroupHeaders = false;
    this.lassoSelection = false;
    this.collapsedGroups = [];
    this.errorMode = 'replace';
    this.preserveScroll = true;
    this.updateMode = 'immutable';
    this.streamMode = 'snapshot';
    this.concurrency = 'latest-wins';
    this.insertPosition = 'end';
    this.retryPolicy = { maxAttempts: 1 };
    this.query = {};
    this.pollingInterval = 0;
    this.remoteOperations = {};
    this.total = null;
    this.pageSize = 50;
    this.pageIndex = 0;
    this.sortDescriptors = [];
    this.sortOptions = [];
    this.sortDropdownLabel = 'Sort';
    this.showUnsorted = true;
    this.multiSort = false;
    this.comparators = {};
    this.collation = undefined;
    this.pauseWhenHidden = true;
  }
}
