import { type WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { type WarVirtualScrollerGroupBy } from './virtual-scroller-groups.js';
import { VirtualScrollerPropertiesTreeSelectionBase } from './virtual-scroller-base-properties-tree-selection.js';

/** Declares the 33 properties from loadThreshold to footerSize. */
export abstract class VirtualScrollerPropertiesStickyIndexBase extends VirtualScrollerPropertiesTreeSelectionBase {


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

  declare stickyHeaders: boolean;

  declare stickyOffsetTop: number;

  declare stickyOffsetBottom: number;

  declare stickyLevels: number;

  declare stackMode: 'stack' | 'replace-deepest-only';

  declare stickyTransition: 'instant' | 'push';

  declare headerSize: number;

  declare footerSize: number;

  static override properties = {
    ...VirtualScrollerPropertiesTreeSelectionBase.properties,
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
    stickyHeaders: { type: Boolean, attribute: 'sticky-headers' },
    stickyOffsetTop: { type: Number, attribute: 'sticky-offset-top' },
    stickyOffsetBottom: { type: Number, attribute: 'sticky-offset-bottom' },
    stickyLevels: { type: Number, attribute: 'sticky-levels' },
    stackMode: { attribute: 'stack-mode' },
    stickyTransition: { attribute: 'sticky-transition' },
    headerSize: { type: Number, attribute: 'header-size' },
    footerSize: { type: Number, attribute: 'footer-size' },
  };

  constructor() {
    super();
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
    this.stickyHeaders = false;
    this.stickyOffsetTop = 0;
    this.stickyOffsetBottom = 0;
    this.stickyLevels = 1;
    this.stackMode = 'stack';
    this.stickyTransition = 'instant';
    this.headerSize = 0;
    this.footerSize = 0;
  }
}
