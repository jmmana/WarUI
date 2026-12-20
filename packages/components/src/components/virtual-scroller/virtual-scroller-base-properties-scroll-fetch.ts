import { type WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { type WarVirtualScrollerEasing } from './virtual-scroller-scroll.js';
import { VirtualScrollerPropertiesLoadingGroupsBase } from './virtual-scroller-base-properties-loading-groups.js';

/** Declares the 36 properties from stickThreshold to jumpTop. */
export abstract class VirtualScrollerPropertiesScrollFetchBase extends VirtualScrollerPropertiesLoadingGroupsBase {


  declare stickThreshold: number;

  declare firstItemIndex: number;

  declare loadingStart: boolean;

  declare maxItems: number;

  declare maxInnerStates: number;

  declare wheelToHorizontal: boolean;

  declare columnCount: number;

  declare columnWidth: number | ((column: number) => number);

  declare headerRows: number;

  declare footerRows: number;

  declare pinnedStartColumns: number;

  declare pinnedEndColumns: number;

  declare renderCell:
    | ((
        row: number,
        column: number,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;

  declare anchorStrategy: 'first' | 'focused' | 'center';

  declare maxCacheEntries: number;

  declare deferCorrections: boolean;

  declare scrolling: boolean;

  declare defaultAlign: 'start' | 'center' | 'end' | 'auto';

  declare defaultBehavior: 'instant' | 'smooth';

  declare smoothScrollMaxDistance: number;

  declare scrollPaddingStart: number;

  declare scrollPaddingEnd: number;

  declare scrollMarginStart: number;

  declare scrollPaddingInline: number | null;

  declare respectReducedMotion: boolean;

  declare reducedMotion: boolean | 'system' | 'always' | 'never' | null;

  declare scrollDuration: number;

  declare scrollEasing: WarVirtualScrollerEasing;

  declare interruptOnUserInput: boolean;

  declare maxCorrectionPasses: number;

  declare requestPolicy: 'last-wins' | 'queue';

  declare initialScrollIndex: number | null;

  declare initialScrollOffset: number | null;

  declare initialScrollKey: unknown;

  declare initialAlign: 'start' | 'center' | 'end' | 'auto';

  declare jumpTop: boolean;

  static override properties = {
    ...VirtualScrollerPropertiesLoadingGroupsBase.properties,
    stickThreshold: { type: Number, attribute: 'stick-threshold' },
    firstItemIndex: { type: Number, attribute: 'first-item-index' },
    loadingStart: { type: Boolean, attribute: 'loading-start' },
    maxItems: { type: Number, attribute: 'max-items' },
    maxInnerStates: { type: Number, attribute: 'max-inner-states' },
    wheelToHorizontal: { type: Boolean, attribute: 'wheel-to-horizontal' },
    columnCount: { type: Number, attribute: 'column-count' },
    columnWidth: { attribute: false },
    headerRows: { type: Number, attribute: 'header-rows' },
    footerRows: { type: Number, attribute: 'footer-rows' },
    pinnedStartColumns: { type: Number, attribute: 'pinned-start-columns' },
    pinnedEndColumns: { type: Number, attribute: 'pinned-end-columns' },
    renderCell: { attribute: false },
    anchorStrategy: { attribute: 'anchor-strategy' },
    maxCacheEntries: { type: Number, attribute: 'max-cache-entries' },
    deferCorrections: { type: Boolean, attribute: 'defer-corrections' },
    scrolling: { type: Boolean, reflect: true },
    defaultAlign: { attribute: 'default-align' },
    defaultBehavior: { attribute: 'default-behavior' },
    smoothScrollMaxDistance: {
      type: Number,
      attribute: 'smooth-scroll-max-distance',
    },
    scrollPaddingStart: { type: Number, attribute: 'scroll-padding-start' },
    scrollPaddingEnd: { type: Number, attribute: 'scroll-padding-end' },
    scrollMarginStart: { type: Number, attribute: 'scroll-margin-start' },
    scrollPaddingInline: { type: Number, attribute: 'scroll-padding-inline' },
    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
    },
    reducedMotion: { attribute: false },
    scrollDuration: { type: Number, attribute: 'scroll-duration' },
    scrollEasing: { attribute: false },
    interruptOnUserInput: {
      type: Boolean,
      attribute: 'interrupt-on-user-input',
    },
    maxCorrectionPasses: { type: Number, attribute: 'max-correction-passes' },
    requestPolicy: { attribute: 'request-policy' },
    initialScrollIndex: { type: Number, attribute: 'initial-scroll-index' },
    initialScrollOffset: { type: Number, attribute: 'initial-scroll-offset' },
    initialScrollKey: { attribute: 'initial-scroll-key' },
    initialAlign: { attribute: 'initial-align' },
    jumpTop: { type: Boolean, attribute: 'jump-top' },
  };

  constructor() {
    super();
    this.stickThreshold = 10;
    this.firstItemIndex = 0;
    this.loadingStart = false;
    this.maxItems = 0;
    this.maxInnerStates = 50;
    this.wheelToHorizontal = false;
    this.columnCount = 0;
    this.columnWidth = 120;
    this.headerRows = 0;
    this.footerRows = 0;
    this.pinnedStartColumns = 0;
    this.pinnedEndColumns = 0;
    this.renderCell = null;
    this.anchorStrategy = 'first';
    this.maxCacheEntries = 0;
    this.deferCorrections = false;
    this.scrolling = false;
    this.defaultAlign = 'auto';
    this.defaultBehavior = 'instant';
    this.smoothScrollMaxDistance = 4000;
    this.scrollPaddingStart = 0;
    this.scrollPaddingEnd = 0;
    this.scrollMarginStart = 0;
    this.scrollPaddingInline = null;
    this.respectReducedMotion = true;
    this.reducedMotion = null;
    this.scrollDuration = 0;
    this.scrollEasing = 'ease-out';
    this.interruptOnUserInput = true;
    this.maxCorrectionPasses = 3;
    this.requestPolicy = 'last-wins';
    this.initialScrollIndex = null;
    this.initialScrollOffset = null;
    this.initialScrollKey = undefined;
    this.initialAlign = 'start';
    this.jumpTop = false;
  }
}
