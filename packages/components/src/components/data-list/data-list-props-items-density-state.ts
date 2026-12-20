import type { PropertyDeclarations } from 'lit';
import { DataListBaseViewsExport } from './data-list-base-views-export.js';
import type { DisplayEntry,RequestRun,Row } from './data-list-types.js';
import type { WarDataListGroup,WarDataListPlanEntry,WarDataListTreeNode } from './grouping.js';
import { type WarDataListPagingMode,type WarDataListScrollState } from './paging.js';
import type { WarDataListDensity,WarDataListDiff,WarDataListDividerTemplate,WarDataListDividers,WarDataListErrorPlacement,WarDataListErrorType,WarDataListGridOptions,WarDataListHeaderTemplate,WarDataListItem,WarDataListItemSlots,WarDataListItemStateType,WarDataListItemTemplate,WarDataListKey,WarDataListLayoutName,WarDataListLayoutToggle,WarDataListMasonryOptions,WarDataListMediaLoading,WarDataListPatch,WarDataListResponsiveLayout,WarDataListSelectionMode,WarDataListSizeMode,WarDataListSkeletonShape,WarDataListSource,WarDataListStateStorage,WarDataListTemplateDefinition,WarDataListTemplateResult,WarDataListTemplateSelectorType,WarDataListTransitions } from './types.js';

export class DataListPropsItemsDensityState extends DataListBaseViewsExport {
  static override properties: PropertyDeclarations = {
    items: { attribute: false, noAccessor: true },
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
    selectionMode: { attribute: 'selection-mode' },
    pagingMode: { attribute: 'paging-mode' },
    pageSizeOptions: { attribute: false },
  };

  private rawItems: WarDataListItem[] = [];

  private proxyItems?: WarDataListItem[];

  private proxyDepth = -1;

  private rows: Row[] = [];

  private byKey = new Map<WarDataListKey, Row>();

  private unfilteredCount = 0;

  private atBottomState = true;

  private unseen = 0;

  private lastItemCount = 0;

  private scrollMemory = new Map<string, WarDataListScrollState>();

  private groupTree: WarDataListGroup[] = [];

  private plan?: WarDataListPlanEntry[];

  private display?: DisplayEntry[];

  private baseList: WarDataListItem[] = [];

  private collapsedGroups = new Set<string>();

  private seenGroups = new Set<string>();

  private lastGroupIds = '';

  private treeRoots?: WarDataListTreeNode[];

  private treeIndex?: Map<WarDataListKey, WarDataListTreeNode>;

  private expandedNodes = new Set<WarDataListKey>();

  private treeInitialised = false;

  private loadedChildren = new Map<WarDataListKey, unknown[]>();

  private childState = new Map<
    WarDataListKey,
    {
      status: 'loading' | 'error' | 'done';
      error?: unknown;
      page: number;
      hasMore: boolean;
    }
  >();

  private childAborts = new Map<WarDataListKey, AbortController>();

  private detailOpen = new Set<WarDataListKey>();

  private matchedKeys = new Set<WarDataListKey>();

  private groupAnnouncement = '';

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

  declare error?: WarDataListErrorType;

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

  declare itemState?: WarDataListItemStateType;

  declare layout: WarDataListLayoutName;

  declare defaultLayout?: WarDataListLayoutName;

  declare gridOptions: WarDataListGridOptions;

  declare masonryOptions: WarDataListMasonryOptions;

  declare cardTemplate?: WarDataListItemTemplate;

  declare mediaAspectRatio: number;

  declare mediaLoading: WarDataListMediaLoading;

  declare mediaFallback?: WarDataListTemplateResult | string;

  declare templates?: Record<string, WarDataListTemplateDefinition>;

  declare templateSelector?: WarDataListTemplateSelectorType;

  declare responsiveLayout?: WarDataListResponsiveLayout;

  declare layoutToggle?: WarDataListLayoutToggle;

  declare layoutTemplates?: Record<string, WarDataListItemTemplate>;

  declare layoutPrecedence: 'user' | 'responsive' | 'property';

  declare stateStorage?: WarDataListStateStorage;

  declare transitions?: WarDataListTransitions;

  declare selectionMode: WarDataListSelectionMode;

  /** Client-side pager ('pages'), load-more button, infinite scroll or none. */
  declare pagingMode: WarDataListPagingMode;

  declare pageSizeOptions?: number[];

  constructor() {
    super();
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
    this.selectionMode = 'single';
    this.pagingMode = 'none';
  }
}
