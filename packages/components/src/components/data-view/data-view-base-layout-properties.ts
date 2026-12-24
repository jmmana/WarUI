import type { PropertyDeclarations } from 'lit';
import type { WarDataViewLayout, WarDataViewTemplateResult, WarDataViewKey, WarDataViewBreakpointOverrides, WarDataViewSlotContext, WarDataViewSlots } from './types.js';

import { DataViewLayoutCorePropertiesBase } from './data-view-base-layout-core-properties.js';

/** Declares the sort level, filter, layout, media, transition, responsive, sticky and search properties of the data view. */
export class DataViewLayoutPropertiesBase extends DataViewLayoutCorePropertiesBase {
  static override properties: PropertyDeclarations = {
    layoutSwitcherPosition: {
      type: String,
      attribute: 'layout-switcher-position',
    },
    onLayoutChange: { attribute: false },
    transition: { type: String },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    transitionEasing: { type: String, attribute: 'transition-easing' },
    transitionMaxItems: { type: Number, attribute: 'transition-max-items' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    onSettled: { attribute: false },
    testIds: { type: String, attribute: 'test-ids' },
    testIdPrefix: { type: String, attribute: 'test-id-prefix' },
    onTransitionStart: { attribute: false },
    onTransitionEnd: { attribute: false },
    preserveFocus: { type: Boolean, attribute: 'preserve-focus' },
    scrollAnchor: { type: String, attribute: 'scroll-anchor' },
    responsiveMode: { type: String, attribute: 'responsive-mode' },
    minItemWidth: { type: Number, attribute: 'min-item-width' },
    maxColumns: { type: Number, attribute: 'max-columns' },
    onColumnsChange: { attribute: false },
    breakpoints: { attribute: false },
    breakpointBasis: { type: String, attribute: 'breakpoint-basis' },
    onBreakpointChange: { attribute: false },
    activeBreakpoint: { state: true },
    tableReflow: { type: String, attribute: 'table-reflow', reflect: true },
    reflowBelow: { type: Number, attribute: 'reflow-below' },
    tableWidth: { state: true },
    stickyHeader: { type: Boolean, attribute: 'sticky-header', reflect: true },
    stickyFooter: { type: Boolean, attribute: 'sticky-footer', reflect: true },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    scrollContainer: {
      type: String,
      attribute: 'scroll-container',
      reflect: true,
    },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    slots: { attribute: false },
    searchText: { attribute: false },
    searchable: { type: Boolean },
    searchPlaceholder: { attribute: 'search-placeholder' },
    searchCaseSensitive: { type: Boolean, attribute: 'search-case-sensitive' },
    searchSensitivity: { type: String, attribute: 'search-sensitivity' },
    searchDebounceMs: { type: Number, attribute: 'search-debounce-ms' },
    searchMinLength: { type: Number, attribute: 'search-min-length' },
    searchOnEnter: { type: Boolean, attribute: 'search-on-enter' },
  };

  protected mediaObserver?: IntersectionObserver;

  protected mediaObserverMargin?: string;

  /** @internal */ readonly mediaLoaded = new Set<string>();

  declare layoutSwitcherPosition: 'toolbar-start' | 'toolbar-end' | 'none';

  declare onLayoutChange?: (detail: {
    previous: WarDataViewLayout;
    next: WarDataViewLayout;
    source: 'user' | 'api';
  }) => void;

  declare transition: 'none' | 'fade' | 'move';

  declare transitionDuration: number;

  declare transitionEasing: string;

  declare transitionMaxItems: number;

  declare onTransitionStart?: () => void;

  declare onTransitionEnd?: () => void;

  protected flipFirst?: Map<Element, DOMRect>;

  protected flipRuns: Animation[] = [];

  declare preserveFocus: boolean;

  declare scrollAnchor: 'focused' | 'first-visible' | 'top';

  protected restoreFocusKey?: WarDataViewKey;

  declare responsiveMode: 'none' | 'container' | 'viewport';

  declare minItemWidth: number;

  declare maxColumns: number;

  declare onColumnsChange?: (columns: number) => void;

  protected responsiveObserver?: ResizeObserver;

  protected lastResponsiveWidth = -1;

  declare breakpoints?: Record<string, WarDataViewBreakpointOverrides>;

  declare breakpointBasis: 'container' | 'viewport';

  declare onBreakpointChange?: (detail: {
    previous: string | undefined;
    next: string | undefined;
    resolvedOptions: WarDataViewBreakpointOverrides;
  }) => void;

  declare activeBreakpoint?: string;

  protected layoutOverridden = false;

  protected applyingBreakpoint = false;

  declare tableReflow: 'none' | 'stack' | 'scroll';

  declare reflowBelow: number;

  declare tableWidth: number;

  declare stickyHeader: boolean;

  declare stickyFooter: boolean;

  declare stickyOffset: number;

  declare scrollContainer: 'internal' | 'page';

  declare headerTemplate?: (
    context: WarDataViewSlotContext,
  ) => WarDataViewTemplateResult;

  declare footerTemplate?: (
    context: WarDataViewSlotContext,
  ) => WarDataViewTemplateResult;

  /** Named slot renderers; take precedence over headerTemplate and footerTemplate. */
  declare slots?: WarDataViewSlots;

  declare searchText: string;

  /** Shows the quick search box. */
  declare searchable: boolean;

  declare searchPlaceholder: string;

  declare searchCaseSensitive: boolean;

  declare searchSensitivity?: 'base' | 'accent' | 'case' | 'variant';

  /** Milliseconds typing must pause before the query applies; 0 applies synchronously. */
  declare searchDebounceMs: number;

  /** Shorter queries show all items and a hint. */
  declare searchMinLength: number;

  /** Applies the query only when Enter is pressed. */
  declare searchOnEnter: boolean;

  /** `on` writes the `data-testid` attributes of the scheme in testids.ts. */
  declare testIds?: 'on' | 'off';

  /** First segment of every test ID, `wdv` when not set; give each list of a page its own. */
  declare testIdPrefix?: string;

  /**
   * Turns off the transitions and animations of the list and formats dates and
   * numbers in `en-US` (unless `locale` is set) and UTC.
   */
  declare testMode?: boolean;

  /** Called each time the list settles; see `whenSettled()`. */
  declare onSettled?: (detail: { error: boolean }) => void;

  constructor() {
    super();
    this.searchText = '';
    this.searchable = false;
    this.searchPlaceholder = 'Search';
    this.searchCaseSensitive = false;
    this.searchDebounceMs = 0;
    this.searchMinLength = 0;
    this.searchOnEnter = false;
    this.layoutSwitcherPosition = 'toolbar-start';
    this.transition = 'none';
    this.transitionDuration = 300;
    this.transitionEasing = 'ease';
    this.transitionMaxItems = 50;
    this.preserveFocus = true;
    this.scrollAnchor = 'focused';
    this.responsiveMode = 'none';
    this.minItemWidth = 200;
    this.maxColumns = 12;
    this.breakpointBasis = 'container';
    this.tableReflow = 'none';
    this.reflowBelow = 640;
    this.tableWidth = 0;
    this.stickyHeader = false;
    this.stickyFooter = false;
    this.stickyOffset = 0;
    this.scrollContainer = 'internal';
  }
}
