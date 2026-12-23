import type { PropertyDeclarations } from 'lit';
import type {
  WarDataViewGroupDescriptor,
  WarDataViewDataChangeHandler,
  WarDataViewStateChangeHandler,
  WarDataViewKeyHandler,
  WarDataViewErrorHandler,
  WarDataViewRowsRenderedHandler,
  WarDataViewItemsChangedHandler,
  WarDataViewCallback,
  WarDataViewRetryHandler,
  WarDataViewPollHandler,
  WarDataViewCacheHitHandler,
  WarDataViewMutationHandler,
  WarDataViewItemClickHandler,
  WarDataViewGroupExpandHandler,
  WarDataViewPageChangeHandler,
  WarDataViewQueryChangeHandler,
  WarDataViewKey,
} from './types.js';
import { DataViewQueryPropertiesBase } from './data-view-base-query-properties.js';

/** Declares the pointer, masonry, strip, group and event callback properties of the data view. */
export class DataViewEventPropertiesBase extends DataViewQueryPropertiesBase {
  static override properties: PropertyDeclarations = {
    pointerAdaptive: { type: Boolean, attribute: 'pointer-adaptive' },
    coarsePointerSafeguard: {
      type: Boolean,
      attribute: 'coarse-pointer-safeguard',
    },
    hoverActions: { type: String, attribute: 'hover-actions', reflect: true },
    gap: { type: String },
    rowGap: { type: String, attribute: 'row-gap' },
    columnGap: { type: String, attribute: 'column-gap' },
    masonryOrder: { type: String, attribute: 'masonry-order' },
    onLayoutComplete: { attribute: false },
    stripAtStart: { state: true },
    stripAtEnd: { state: true },
    compactSlots: { attribute: false },
    denseSlots: { attribute: false },
    equalHeightRows: {
      type: Boolean,
      attribute: 'equal-height-rows',
      reflect: true,
    },
    groupDescriptors: { attribute: false },
    expandedGroupKeys: { attribute: false },
  };

  declare pointerAdaptive: boolean;

  declare coarsePointerSafeguard: boolean;

  declare hoverActions: 'always' | 'hover' | 'never';

  protected pointerQuery?: MediaQueryList;

  declare gap: string;

  declare rowGap?: string;

  declare columnGap?: string;

  declare masonryOrder: 'balanced' | 'sequential';

  declare onLayoutComplete?: (detail: {
    columns: number;
    heights: number[];
  }) => void;

  protected masonryObserver?: ResizeObserver;

  protected masonryFrame = 0;

  declare stripAtStart: boolean;

  declare stripAtEnd: boolean;

  declare compactSlots: string[];

  declare denseSlots: string[];

  declare equalHeightRows: boolean;

  declare groupDescriptors: WarDataViewGroupDescriptor[];

  declare expandedGroupKeys: string[];

  onDataChange?: WarDataViewDataChangeHandler;

  onLoadStateChange?: WarDataViewStateChangeHandler;

  onDuplicateKey?: WarDataViewKeyHandler;

  onError?: WarDataViewErrorHandler;

  onRowsRendered?: WarDataViewRowsRenderedHandler;

  onItemsChanged?: WarDataViewItemsChangedHandler;

  onStreamComplete?: WarDataViewCallback;

  onStreamError?: WarDataViewErrorHandler;

  onRequestCancelled?: WarDataViewCallback;

  onRetry?: WarDataViewRetryHandler;

  onPoll?: WarDataViewPollHandler;

  onCacheHit?: WarDataViewCacheHitHandler;

  onMutationPending?: WarDataViewMutationHandler;

  onMutationCommit?: WarDataViewMutationHandler;

  onMutationRollback?: WarDataViewMutationHandler;

  onItemClick?: WarDataViewItemClickHandler;

  onGroupExpand?: WarDataViewGroupExpandHandler;

  onPageChange?: WarDataViewPageChangeHandler;

  onQueryChange?: WarDataViewQueryChangeHandler;

  readonly rowRenderCount = new Map<WarDataViewKey, number>();

  constructor() {
    super();
    this.groupDescriptors = [];
    this.pointerAdaptive = false;
    this.coarsePointerSafeguard = false;
    this.hoverActions = 'hover';
    this.gap = 'md';
    this.masonryOrder = 'balanced';
    this.stripAtStart = true;
    this.stripAtEnd = false;
    this.compactSlots = [];
    this.denseSlots = [];
    this.equalHeightRows = false;
    this.expandedGroupKeys = [];
  }
}
