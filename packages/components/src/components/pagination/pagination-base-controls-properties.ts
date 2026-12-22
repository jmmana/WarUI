import { list } from './pagination-constants.js';
import { type WarPaginationSizeStrategy, type WarPaginationState, type WarPaginationVariant, type WarPaginationBreakpoint } from './pagination-types.js';
import { type WarPaginationDataSource } from './pagination-data.js';
import { type WarPaginationItem } from './pagination-items.js';
import { type PropertyDeclarations } from 'lit';
import { PaginationNavigationPropertiesBase } from './pagination-base-navigation-properties.js';

/** Declares the page size, jumper, data source and appearance properties of the pagination. */
export class PaginationControlsPropertiesBase extends PaginationNavigationPropertiesBase {
  static override properties: PropertyDeclarations = {
    showPageSizeSelector: {
      type: Boolean,
      attribute: 'show-page-size-selector',
    },
    pageSizeOptions: { attribute: 'page-size-options', converter: list },
    maxPageSize: { type: Number, attribute: 'max-page-size' },
    showAllOption: { type: Boolean, attribute: 'show-all-option' },
    allOptionMaxItems: { type: Number, attribute: 'all-option-max-items' },
    allSelected: { type: Boolean, attribute: 'all-selected', reflect: true },
    pageSizeLabel: { attribute: 'page-size-label' },
    allOptionLabel: { attribute: 'all-option-label' },
    formatPageSizeOption: { attribute: false },
    pageSizeStrategy: { attribute: 'page-size-strategy' },
    resolveAnchor: { attribute: false },
    showQuickJumper: { type: Boolean, attribute: 'show-quick-jumper' },
    jumperLabel: { attribute: 'jumper-label' },
    jumperSubmitOn: { attribute: 'jumper-submit-on' },
    jumperOutOfRange: { attribute: 'jumper-out-of-range' },
    jumperInputMode: { attribute: 'jumper-input-mode' },
    jumperVariant: { attribute: 'jumper-variant' },
    jumperButton: { attribute: 'jumper-button' },
    jumperErrorDisplay: { attribute: 'jumper-error-display' },
    validateJump: { attribute: false },
    hideOnSinglePage: { type: Boolean, attribute: 'hide-on-single-page' },
    layout: {},
    loading: { type: Boolean, reflect: true },
    guardTimeout: { type: Number, attribute: 'guard-timeout' },
    debounce: { type: Number },
    onTotalChange: { attribute: 'on-total-change' },
    dataSource: { attribute: false },
    errorPolicy: { attribute: 'error-policy' },
    cache: { type: Boolean },
    prefetch: { type: Number },
    urlSync: { type: Boolean, attribute: 'url-sync' },
    pageParam: { attribute: 'page-param' },
    pageSizeParam: { attribute: 'page-size-param' },
    urlHistory: { attribute: 'url-history' },
    persistKey: { attribute: 'persist-key' },
    variant: {},
    size: { reflect: true },
    shape: { reflect: true },
    appearance: { reflect: true },
    align: { reflect: true },
    orientation: { reflect: true },
    sizeSelectorStyle: { attribute: 'size-selector-style' },
    edgeContent: { attribute: 'edge-content' },
    controlsPosition: { attribute: 'controls-position' },
    hideDisabledEdges: { type: Boolean, attribute: 'hide-disabled-edges' },
    ellipsisAction: { attribute: 'ellipsis-action' },
    jumpStep: { type: Number, attribute: 'jump-step' },
    formatPage: { attribute: false },
    getItemLabel: { attribute: false },
    getPageHref: { attribute: false },
    renderItemContent: { attribute: false },
    breakpoints: { type: Array },
  };

  declare showPageSizeSelector: boolean;

  declare pageSizeOptions: number[];

  declare maxPageSize: number | undefined;

  declare showAllOption: boolean;

  declare allOptionMaxItems: number | undefined;

  declare allSelected: boolean;

  declare pageSizeLabel: string | undefined;

  declare allOptionLabel: string | undefined;

  declare formatPageSizeOption: ((size: number) => string) | undefined;

  declare pageSizeStrategy: WarPaginationSizeStrategy;

  /** Item index (0-based) to keep visible when the page size changes. */
  declare resolveAnchor:
    ((state: WarPaginationState) => number | undefined) | undefined;

  declare showQuickJumper: boolean;

  declare jumperLabel: string | undefined;

  declare jumperSubmitOn: 'enter' | 'blur' | 'both';

  declare jumperOutOfRange: 'clamp' | 'reject';

  declare jumperInputMode: 'free' | 'numeric';

  declare jumperVariant: 'input' | 'stepper';

  declare jumperButton: 'always' | 'when-dirty' | 'never';

  declare jumperErrorDisplay: 'inline' | 'tooltip' | 'none';

  /** Returns an error message to reject a jump. */
  declare validateJump: ((page: number) => string | undefined) | undefined;

  declare hideOnSinglePage: boolean;

  /** Comma-separated order of `info`, `size`, `pager` and `jumper`. */
  declare layout: string;

  declare loading: boolean;

  declare guardTimeout: number;

  /** Milliseconds that user navigation waits before it is applied. */
  declare debounce: number;

  declare onTotalChange: 'clamp' | 'reset';

  declare dataSource: WarPaginationDataSource | undefined;

  declare errorPolicy: 'stay' | 'revert';

  declare cache: boolean;

  /** Pages after the current one loaded ahead of time (needs `cache`). */
  declare prefetch: number;

  declare urlSync: boolean;

  declare pageParam: string;

  declare pageSizeParam: string;

  declare urlHistory: 'push' | 'replace';

  /** `localStorage` key that keeps page and page size between visits. */
  declare persistKey: string | undefined;

  declare variant: WarPaginationVariant;

  declare size: 'xs' | 'sm' | 'md' | 'lg';

  declare shape: 'rounded' | 'pill' | 'square';

  declare appearance: 'default' | 'outlined' | 'text' | 'filled';

  declare align: 'start' | 'center' | 'end' | 'between';

  declare orientation: 'horizontal' | 'vertical';

  declare sizeSelectorStyle: 'select' | 'buttons';

  declare edgeContent: 'icon' | 'text' | 'both';

  /** Where the step controls sit relative to the page numbers. */
  declare controlsPosition: 'split' | 'start' | 'end';

  declare hideDisabledEdges: boolean;

  declare ellipsisAction: 'none' | 'jump' | 'menu';

  /** Pages skipped by a clickable ellipsis; 0 goes to the hidden middle. */
  declare jumpStep: number;

  declare formatPage: ((page: number) => string) | undefined;

  declare getItemLabel:
    ((page: number, current: boolean) => string) | undefined;

  /** Renders page items and step controls as links. */
  declare getPageHref: ((page: number) => string) | undefined;

  declare renderItemContent:
    ((item: WarPaginationItem, current: boolean) => unknown) | undefined;

  declare breakpoints: WarPaginationBreakpoint[] | undefined;

  /** Sets the control properties to their defaults. */
  constructor() {
    super();
    this.showPageSizeSelector = false;
    this.pageSizeOptions = [10, 20, 50, 100];
    this.showAllOption = false;
    this.allSelected = false;
    this.pageSizeStrategy = 'preserve-first';
    this.showQuickJumper = false;
    this.jumperSubmitOn = 'enter';
    this.jumperOutOfRange = 'clamp';
    this.jumperInputMode = 'numeric';
    this.jumperVariant = 'input';
    this.jumperButton = 'never';
    this.jumperErrorDisplay = 'inline';
    this.hideOnSinglePage = false;
    this.layout = 'info,size,pager,jumper';
    this.loading = false;
    this.guardTimeout = 0;
    this.debounce = 0;
    this.onTotalChange = 'clamp';
    this.errorPolicy = 'stay';
    this.cache = false;
    this.prefetch = 0;
    this.urlSync = false;
    this.pageParam = 'page';
    this.pageSizeParam = 'pageSize';
    this.urlHistory = 'replace';
    this.variant = 'numeric';
    this.size = 'md';
    this.shape = 'rounded';
    this.appearance = 'default';
    this.align = 'start';
    this.orientation = 'horizontal';
    this.sizeSelectorStyle = 'select';
    this.edgeContent = 'icon';
    this.controlsPosition = 'split';
    this.hideDisabledEdges = false;
    this.ellipsisAction = 'none';
    this.jumpStep = 0;
  }
}
